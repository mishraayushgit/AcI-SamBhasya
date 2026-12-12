import { useState, useEffect, useRef, useCallback } from 'react';

export interface TranscriptLine {
  id: string;
  speaker: 'Doctor' | 'Patient';
  timestamp: string;
  text: string;
  isFinal: boolean;
}

export type EntityCategory = 'Medications' | 'Symptoms' | 'Diagnoses' | 'Procedures';

export interface DetectedEntity {
  id: string;
  category: EntityCategory;
  text: string;
  isNegated: boolean;
}

// Realistic Indian Hospital Clinical Dialogue Simulation
const SIMULATED_CLINICAL_CONVERSATION: {
  speaker: 'Doctor' | 'Patient';
  text: string;
  delayMs: number;
  entities?: { category: EntityCategory; text: string; isNegated?: boolean }[];
  checklist?: Record<string, boolean>;
}[] = [
  {
    speaker: 'Doctor',
    text: 'Namaste Rahul ji. Please sit down. How have you been feeling since our last visit?',
    delayMs: 1400,
  },
  {
    speaker: 'Patient',
    text: 'Namaste doctor saab. The headaches have increased over the past week, especially in the afternoons.',
    delayMs: 3800,
    entities: [{ category: 'Symptoms', text: 'Headache', isNegated: false }],
    checklist: { 'Chief complaint': true },
  },
  {
    speaker: 'Doctor',
    text: 'I see. Is the pain throbbing or dull, and is it on one side or both temples?',
    delayMs: 3200,
  },
  {
    speaker: 'Patient',
    text: 'It starts behind my right eye and spreads to the forehead. Bright lights make it much worse.',
    delayMs: 4200,
    entities: [
      { category: 'Symptoms', text: 'Unilateral periorbital pain', isNegated: false },
      { category: 'Symptoms', text: 'Photophobia', isNegated: false },
    ],
    checklist: { 'History of presenting illness': true },
  },
  {
    speaker: 'Doctor',
    text: 'Any nausea, vomiting, or visual aura like flashing lights before the headache starts?',
    delayMs: 3500,
  },
  {
    speaker: 'Patient',
    text: 'Yes, mild nausea, and I see zigzag lines for about twenty minutes before the pain hits. No vomiting though.',
    delayMs: 4000,
    entities: [
      { category: 'Symptoms', text: 'Nausea', isNegated: false },
      { category: 'Symptoms', text: 'Visual aura / Scintillating scotoma', isNegated: false },
      { category: 'Symptoms', text: 'Vomiting', isNegated: true }, // Negated item
    ],
  },
  {
    speaker: 'Doctor',
    text: 'Have you taken any painkillers, like Paracetamol or Naproxen, and did they give relief?',
    delayMs: 3800,
  },
  {
    speaker: 'Patient',
    text: 'I took Dolo 650 twice, but it only reduced the sharpness slightly. I have not taken Naproxen.',
    delayMs: 4400,
    entities: [
      { category: 'Medications', text: 'Tab Dolo (Paracetamol) 650mg', isNegated: false },
      { category: 'Medications', text: 'Naproxen', isNegated: true }, // Negated
    ],
    checklist: { 'Allergies reviewed': true },
  },
  {
    speaker: 'Doctor',
    text: 'Understood. We will check your blood pressure and eye fundus today to rule out secondary causes. We will also start prophylaxis.',
    delayMs: 4200,
    entities: [
      { category: 'Procedures', text: 'Blood pressure check', isNegated: false },
      { category: 'Procedures', text: 'Fundus examination', isNegated: false },
      { category: 'Diagnoses', text: 'Migraine with aura (G43.109)', isNegated: false },
      { category: 'Medications', text: 'Tab Flunarizine 5mg', isNegated: false },
    ],
    checklist: { 'Assessment': true, 'Plan': true, 'Vitals recorded': true },
  },
];

export function useTranscriptStream(isRecording: boolean) {
  const [transcriptLines, setTranscriptLines] = useState<TranscriptLine[]>([]);
  const [interimText, setInterimText] = useState<string>('');
  const [isScrolledUp, setIsScrolledUp] = useState<boolean>(false);
  const [detectedEntities, setDetectedEntities] = useState<DetectedEntity[]>([]);
  const [checklistStatus, setChecklistStatus] = useState<Record<string, boolean>>({});

  const containerRef = useRef<HTMLDivElement | null>(null);
  const simulationIndex = useRef<number>(0);
  const simulationTimer = useRef<NodeJS.Timeout | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Auto-scroll handler
  const scrollToBottom = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
      setIsScrolledUp(false);
    }
  }, []);

  // Detect manual scroll
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 40;
    setIsScrolledUp(!isAtBottom);
  }, []);

  // Format elapsed seconds to mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle speaker role for a specific turn
  const swapSpeaker = useCallback((lineId: string) => {
    setTranscriptLines((prev) =>
      prev.map((line) =>
        line.id === lineId
          ? { ...line, speaker: line.speaker === 'Doctor' ? 'Patient' : 'Doctor' }
          : line
      )
    );
  }, []);

  // Dismiss a detected entity
  const dismissEntity = useCallback((id: string) => {
    setDetectedEntities((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Manually toggle or set checklist item
  const updateChecklistItem = useCallback((itemKey: string, value: boolean) => {
    setChecklistStatus((prev) => ({ ...prev, [itemKey]: value }));
  }, []);

  // Clear transcript and stream state
  const clearTranscript = useCallback(() => {
    setTranscriptLines([]);
    setInterimText('');
    setDetectedEntities([]);
    setChecklistStatus({});
    simulationIndex.current = 0;
  }, []);

  // Streaming effect
  useEffect(() => {
    if (!isRecording) {
      if (simulationTimer.current) {
        clearTimeout(simulationTimer.current);
        simulationTimer.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    // Try live WebSocket if endpoint exists: WS /api/samvad/stream
    // TODO: Connect to live WebSocket in production deployment
    try {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/api/samvad/stream`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'transcript_chunk') {
            if (data.isFinal) {
              setTranscriptLines((prev) => [
                ...prev,
                {
                  id: `line-${Date.now()}-${Math.random()}`,
                  speaker: data.role === 'patient' ? 'Patient' : 'Doctor',
                  timestamp: data.timestamp || '00:00',
                  text: data.text,
                  isFinal: true,
                },
              ]);
              setInterimText('');
            } else {
              setInterimText(data.text);
            }
          } else if (data.type === 'entity') {
            setDetectedEntities((prev) => {
              if (prev.some((e) => e.text.toLowerCase() === data.text.toLowerCase())) return prev;
              return [
                ...prev,
                {
                  id: data.id || `entity-${Date.now()}-${Math.random()}`,
                  category: data.category,
                  text: data.text,
                  isNegated: !!data.isNegated,
                },
              ];
            });
          } else if (data.type === 'checklist') {
            setChecklistStatus((prev) => ({
              ...prev,
              [data.itemKey]: !!data.completed,
            }));
          }
        } catch {
          // Ignore parse errors
        }
      };

      ws.onerror = () => {
        // Fallback gracefully to realistic clinical simulation in mock mode
        startSimulation();
      };
    } catch {
      startSimulation();
    }

    // Fallback simulation
    function startSimulation() {
      let elapsedSeconds = 0;

      const runNextTurn = () => {
        if (simulationIndex.current >= SIMULATED_CLINICAL_CONVERSATION.length) {
          return;
        }

        const turn = SIMULATED_CLINICAL_CONVERSATION[simulationIndex.current];

        // 1. Show interim partial typing first
        setInterimText(`${turn.speaker}: ${turn.text.slice(0, 18)}...`);

        simulationTimer.current = setTimeout(() => {
          elapsedSeconds += Math.round(turn.delayMs / 1000);
          setTranscriptLines((prev) => [
            ...prev,
            {
              id: `line-${Date.now()}-${simulationIndex.current}`,
              speaker: turn.speaker,
              timestamp: formatTime(elapsedSeconds),
              text: turn.text,
              isFinal: true,
            },
          ]);
          setInterimText('');

          // Dispatch simulated live entities if present
          if (turn.entities && turn.entities.length > 0) {
            setDetectedEntities((prev) => {
              const newItems: DetectedEntity[] = [];
              for (const item of turn.entities!) {
                if (!prev.some((p) => p.text.toLowerCase() === item.text.toLowerCase())) {
                  newItems.push({
                    id: `entity-${Date.now()}-${Math.random()}`,
                    category: item.category,
                    text: item.text,
                    isNegated: !!item.isNegated,
                  });
                }
              }
              return [...prev, ...newItems];
            });
          }

          // Dispatch simulated checklist items if present
          if (turn.checklist) {
            setChecklistStatus((prev) => ({ ...prev, ...turn.checklist }));
          }

          simulationIndex.current += 1;

          if (isRecording) {
            simulationTimer.current = setTimeout(runNextTurn, 2200);
          }
        }, 1200);
      };

      simulationTimer.current = setTimeout(runNextTurn, 1000);
    }

    return () => {
      if (simulationTimer.current) clearTimeout(simulationTimer.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [isRecording]);

  // Scroll to bottom when new final lines arrive if user hasn't scrolled up
  useEffect(() => {
    if (!isScrolledUp) {
      scrollToBottom();
    }
  }, [transcriptLines, isScrolledUp, scrollToBottom]);

  return {
    transcriptLines,
    interimText,
    isScrolledUp,
    containerRef,
    detectedEntities,
    checklistStatus,
    dismissEntity,
    updateChecklistItem,
    handleScroll,
    scrollToBottom,
    swapSpeaker,
    clearTranscript,
  };
}
