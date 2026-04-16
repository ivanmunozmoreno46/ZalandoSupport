import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Send, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Package, 
  CreditCard, 
  UserRound, 
  BarChart3,
  Terminal,
  ChevronRight,
  RefreshCw,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { classifyText, ClassificationResult } from "./services/classifier";
import { cn } from "@/lib/utils";

interface HistoryItem {
  id: string;
  text: string;
  result: ClassificationResult;
  timestamp: number;
}

export default function App() {
  const [inputText, setInputText] = useState("");
  const [isClassifying, setIsClassifying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem("zalando_nlp_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem("zalando_nlp_history", JSON.stringify(history));
  }, [history]);

  const handleClassify = async () => {
    if (!inputText.trim()) {
      toast.error("Por favor, introduce un texto para analizar.");
      return;
    }

    setIsClassifying(true);
    setProgress(0);
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev; // Stay at 95% until finished
        const increment = Math.random() * 15;
        return Math.min(prev + increment, 95);
      });
    }, 400);

    try {
      const classification = await classifyText(inputText);
      clearInterval(progressInterval);
      setProgress(100);
      
      // Small delay to show 100% before updating result
      setTimeout(() => {
        setResult(classification);
        setIsClassifying(false);
      }, 500);
      
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(7),
        text: inputText,
        result: classification,
        timestamp: Date.now(),
      };
      
      setHistory(prev => [newItem, ...prev].slice(0, 20));
      toast.success("Análisis completado con éxito.");
    } catch (error) {
      toast.error("Error al clasificar el texto. Inténtalo de nuevo.");
      console.error(error);
    } finally {
      setIsClassifying(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "DEVOLUCION": return <RefreshCw className="w-4 h-4" />;
      case "ENTREGA_FALLIDA": return <Package className="w-4 h-4" />;
      case "CAMBIO_TALLA": return <UserRound className="w-4 h-4" />;
      case "FACTURACION": return <CreditCard className="w-4 h-4" />;
      case "MANUAL_REVIEW": return <AlertCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getSentimentColor = (score: number) => {
    if (score <= 2) return "text-red-500";
    if (score === 3) return "text-yellow-500";
    return "text-[#00ff9d]";
  };

  const getSentimentFill = (score: number) => {
    const width = (score / 5) * 100;
    let color = "#00ff9d";
    if (score <= 2) color = "#ff4444";
    else if (score === 3) color = "#ffcc00";
    
    return { width: `${width}%`, backgroundColor: color, boxShadow: `0 0 15px ${color}` };
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a] font-sans selection:bg-[#ff6b00] selection:text-white">
      <header className="sticky top-0 z-50 h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="font-black tracking-[2px] text-lg uppercase">
            ZALANDO <span className="text-[#ff6b00]">NLP</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-[#ff6b00]/10 text-[#ff6b00] border border-[#ff6b00]/20 px-3 py-1 rounded-sm text-[10px] font-bold tracking-widest uppercase glow-orange">
            SISTEMA ACTIVO • LATENCIA 12ms
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Left Column: Input & History */}
        <div className="lg:col-span-4 space-y-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-400">Entrada de Datos</h2>
              <span className="font-mono text-[9px] text-[#ff6b00]">ID: #88921-X</span>
            </div>
            <Card className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
              <CardContent className="p-0">
                <Textarea 
                  placeholder="Pega aquí el email o formulario del cliente..."
                  className="min-h-[350px] border-none focus-visible:ring-0 rounded-none bg-gray-50/30 font-sans text-sm p-6 resize-none placeholder:opacity-40 text-gray-700 leading-relaxed"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="rounded-md font-mono text-[10px] uppercase hover:bg-gray-100 text-gray-400"
                    onClick={() => setInputText("")}
                  >
                    Clear
                  </Button>
                  <Button 
                    className="bg-[#ff6b00] text-white rounded-md font-bold text-[11px] uppercase px-6 hover:bg-[#ff8533] transition-all disabled:opacity-50 glow-orange"
                    onClick={handleClassify}
                    disabled={isClassifying || !inputText.trim()}
                  >
                    {isClassifying ? (
                      <RefreshCw className="w-3 h-3 animate-spin mr-2" />
                    ) : (
                      <Send className="w-3 h-3 mr-2" />
                    )}
                    Analizar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-400">Recent Logs</h2>
              <History className="w-3 h-3 text-gray-300" />
            </div>
            <ScrollArea className="h-[250px] bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="divide-y divide-gray-100">
                {history.length === 0 ? (
                  <div className="p-12 text-center opacity-40 font-mono text-[10px] italic">
                    No classification logs found.
                  </div>
                ) : (
                  history.map((item) => (
                    <button 
                      key={item.id}
                      className="w-full p-4 text-left hover:bg-gray-50 transition-colors group"
                      onClick={() => {
                        setInputText(item.text);
                        setResult(item.result);
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9px] text-gray-400">
                            {new Date(item.timestamp).toLocaleTimeString()}
                          </span>
                          <Badge variant="outline" className="text-[8px] px-1 py-0 border-[#ff6b00]/30 text-[#ff6b00] font-mono">
                            {item.result.clasificacion.categoria_principal}
                          </Badge>
                        </div>
                        <ChevronRight className="w-3 h-3 text-gray-300 group-hover:text-gray-500 transition-all" />
                      </div>
                      <p className="text-[11px] font-sans line-clamp-1 text-gray-500 group-hover:text-gray-800">
                        {item.text}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </section>
        </div>

        {/* Middle Column: Visualization */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center py-12 relative">
          <div className="scan-line" />
          
          <div className="relative w-[200px] h-[200px] flex items-center justify-center mb-8">
            {/* Background Circle */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="100"
                cy="100"
                r="85"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-100"
              />
              {/* Progress Circle */}
              <motion.circle
                cx="100"
                cy="100"
                r="85"
                fill="none"
                stroke="#ff6b00"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ strokeDasharray: "0 534" }}
                animate={{ 
                  strokeDasharray: `${(progress / 100) * 534} 534`,
                  opacity: isClassifying || progress === 100 ? 1 : 0.2
                }}
                transition={{ type: "spring", bounce: 0, duration: 0.5 }}
              />
            </svg>

            {/* Center Content */}
            <div className={cn(
              "w-[150px] h-[150px] rounded-full flex flex-col items-center justify-center relative transition-all duration-500 bg-white shadow-sm border border-gray-100",
              isClassifying && "animate-pulse-glow"
            )}>
              <div className="font-bold text-[10px] tracking-[3px] uppercase text-gray-400 mb-1">
                {isClassifying ? "ANALIZANDO" : "READY"}
              </div>
              <div className="text-3xl font-black text-[#ff6b00] tabular-nums">
                {isClassifying || progress > 0 ? `${Math.round(progress)}%` : "--%"}
              </div>
              {isClassifying && <RefreshCw className="w-3 h-3 text-[#ff6b00] mt-2 animate-spin opacity-50" />}
            </div>
          </div>

          <div className="text-[10px] uppercase tracking-[4px] text-gray-400 mb-12">Red Neuronal Activa</div>

          <div className="w-full space-y-4 max-w-[280px]">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider">Confianza</span>
              <span className="font-bold text-gray-800 tracking-tight">
                {result ? `${(result.clasificacion.confianza * 100).toFixed(1)}%` : "--.-%"}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider">Multitema</span>
              <span className="font-bold text-gray-800 tracking-tight">
                {result ? (result.clasificacion.es_multitema ? "VERDADERO" : "FALSO") : "---"}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider">Review Manual</span>
              <span className="font-bold text-gray-800 tracking-tight">
                {result ? (result.flags.requiere_accion_humana ? "REQUERIDA" : "NO REQUERIDA") : "---"}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Results JSON */}
        <div className="lg:col-span-4 space-y-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-400">Salida Clasificada</h2>
              <BarChart3 className="w-3 h-3 text-gray-300" />
            </div>
            
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-6"
                >
                  <Card className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <CardContent className="p-6 space-y-8">
                      <div className="text-center space-y-3">
                        <span className="text-[10px] text-gray-400 uppercase tracking-[2px]">Categoría Principal</span>
                        <div className="inline-block bg-[#ff6b00] text-white px-6 py-2 rounded-full font-black text-sm tracking-tight glow-orange">
                          {result.clasificacion.categoria_principal}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] text-gray-400 uppercase tracking-[2px]">Descripción del Caso</span>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed italic border-l-2 border-gray-100 pl-4">
                          "{result.entidades.descripcion_caso}"
                        </p>
                      </div>

                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="json-output" className="border-none">
                          <AccordionTrigger className="py-2 text-[10px] text-gray-400 uppercase tracking-[2px] hover:no-underline hover:text-gray-600">
                            Ver Datos Brutos (JSON)
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="bg-gray-50 rounded-lg p-5 border-l-4 border-[#ff6b00] font-mono text-[12px] text-gray-700 leading-relaxed overflow-x-auto mt-2">
                              <pre className="whitespace-pre-wrap">
                                {JSON.stringify(result, null, 2)}
                              </pre>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-gray-400 uppercase tracking-[2px]">Sentimiento</span>
                          <span className={cn("text-xs font-bold", getSentimentColor(result.entidades.sentimiento_score))}>
                            {result.entidades.sentimiento_score}/5
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={getSentimentFill(result.entidades.sentimiento_score)}
                            className="h-full rounded-full transition-all duration-1000"
                          />
                        </div>
                        <div className={cn("text-[9px] font-bold uppercase tracking-widest text-right", getSentimentColor(result.entidades.sentimiento_score))}>
                          {result.entidades.sentimiento_score <= 2 ? "Muy Cabreado / Urgente" : 
                           result.entidades.sentimiento_score === 3 ? "Neutral / Informativo" : "Amable / Positivo"}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <div className="h-[450px] bg-white rounded-xl flex flex-col items-center justify-center text-center p-8 space-y-4 border border-gray-200 shadow-sm">
                  <Clock className="w-8 h-8 text-gray-200" />
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-[2px] text-gray-300">Awaiting execution...</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      <footer className="h-[40px] bg-white border-t border-gray-200 flex items-center px-8 text-[10px] text-gray-400 tracking-[1px] uppercase mt-auto">
        <span>&copy; 2026 ZALANDO AI SERVICES • NÚCLEO DE CLASIFICACIÓN PROPIETARIO • ENTORNO DE PRODUCCIÓN</span>
        <span className="ml-auto">V4.2.1-STABLE</span>
      </footer>
      
      <Toaster position="bottom-right" theme="light" />
    </div>
  );
}
