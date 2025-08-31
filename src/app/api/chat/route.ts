// import { NextResponse } from "next/server";

// export async function POST(req: Request) {
//   const { message } = await req.json();

//   const response = await fetch("http://localhost:11434/api/generate", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       model: "gemma3:4b",
//       prompt: `You are HypeBuddy, a friendly and funny chatbot. User said: "${message}"`,
//       stream: true,
//       max_tokens: 150,
//     }),
//   });

//   const reader = response.body!.getReader();

//   return new NextResponse(
//     new ReadableStream({
//       async start(controller) {
//         while (true) {
//           const { done, value } = await reader.read();
//           if (done) break;
//           controller.enqueue(value);
//         }
//         controller.close();
//       },
//     }),
//     { headers: { "Content-Type": "text/event-stream" } }
//   );
// }
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { message, personality = "funny" } = await req.json();

    const response = await fetch(process.env.OLLAMA_URL || "http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.MODEL_NAME || "gemma3:4b",
        prompt: `You are HypeBuddy, a ${personality} chatbot. User said: "${message} answer like a chatgpt and be short and coinsice "`,
        stream: true,
        max_tokens: 150,
      }),
    });

    if (!response.ok || !response.body) {
      throw new Error("Failed to connect to model server");
    }

    const reader = response.body.getReader();

    return new NextResponse(
      new ReadableStream({
        async start(controller) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }
          controller.close();
        },
      }),
      { headers: { "Content-Type": "text/event-stream" } }
    );
  } catch (error) {
    console.error("Chat API error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}