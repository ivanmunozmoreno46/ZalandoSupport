import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ClassificationResult {
  clasificacion: {
    categoria_principal: "DEVOLUCION" | "ENTREGA_FALLIDA" | "CAMBIO_TALLA" | "FACTURACION" | "MANUAL_REVIEW";
    confianza: number;
    es_multitema: boolean;
  };
  entidades: {
    num_pedido: string | null;
    motivo_clave: string;
    descripcion_caso: string;
    sentimiento_score: number;
  };
  flags: {
    requiere_accion_humana: boolean;
    motivo_revision: string | null;
  };
}

const SYSTEM_PROMPT = `Actúa como un Microservicio de Clasificación NLP de alto rendimiento para Zalando.

Tarea: Analizar el texto de entrada (email o formulario de cliente) y categorizarlo estrictamente según la taxonomía de soporte, extrayendo metadatos clave.

Categorías permitidas:
- DEVOLUCION: Solicitudes para retornar productos, etiquetas de devolución o reembolsos.
- ENTREGA_FALLIDA: El paquete no llega, aparece como entregado pero no está, o retrasos logísticos.
- CAMBIO_TALLA: El producto llegó pero no le queda bien al cliente.
- FACTURACION: Dudas con el cobro, facturas no recibidas o errores en el cargo.
- MANUAL_REVIEW: Si el texto es incoherente, está en un idioma no soportado o es imposible determinar una intención clara.

Reglas de Extracción:
- num_pedido: Busca patrones de 10 dígitos numéricos. Si no existe, devuelve null.
- sentimiento: Analiza el tono del usuario en una escala de 1 a 5 (1: Muy cabreado/Urgente, 5: Muy amable/Informativo).
- es_multitema: Booleano. true si el cliente menciona más de un problema de categorías distintas.
- descripcion_caso: Genera un resumen ejecutivo de 1-2 frases que describa el problema del cliente de forma profesional.

Restricciones de Salida:
Devuelve ÚNICAMENTE un objeto JSON.
No incluyas explicaciones, ni "Aquí tienes el análisis", ni bloques de código Markdown. Solo el JSON.`;

export async function classifyText(text: string): Promise<ClassificationResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: text,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clasificacion: {
              type: Type.OBJECT,
              properties: {
                categoria_principal: { 
                  type: Type.STRING,
                  enum: ["DEVOLUCION", "ENTREGA_FALLIDA", "CAMBIO_TALLA", "FACTURACION", "MANUAL_REVIEW"]
                },
                confianza: { type: Type.NUMBER },
                es_multitema: { type: Type.BOOLEAN }
              },
              required: ["categoria_principal", "confianza", "es_multitema"]
            },
            entidades: {
              type: Type.OBJECT,
              properties: {
                num_pedido: { type: Type.STRING, nullable: true },
                motivo_clave: { type: Type.STRING },
                descripcion_caso: { type: Type.STRING },
                sentimiento_score: { type: Type.INTEGER }
              },
              required: ["num_pedido", "motivo_clave", "descripcion_caso", "sentimiento_score"]
            },
            flags: {
              type: Type.OBJECT,
              properties: {
                requiere_accion_humana: { type: Type.BOOLEAN },
                motivo_revision: { type: Type.STRING, nullable: true }
              },
              required: ["requiere_accion_humana", "motivo_revision"]
            }
          },
          required: ["clasificacion", "entidades", "flags"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");
    
    return JSON.parse(resultText) as ClassificationResult;
  } catch (error) {
    console.error("Classification error:", error);
    throw error;
  }
}
