import ModelClient, { isUnexpected } from "@azure-rest/ai-inference";
import { AzureKeyCredential } from "@azure/core-auth";
import { readFileSync } from "node:fs";

const token = process.env["GITHUB_TOKEN"];
const endpoint = "https://models.github.ai/inference";
const modelName = "meta/Llama-3.2-11B-Vision-Instruct";

function getImageDataUrl(imageFile, imageFormat) {
  const buffer = readFileSync(imageFile);
  return `data:image/${imageFormat};base64,${buffer.toString("base64")}`;
}

export async function main() {
  const client = ModelClient(endpoint, new AzureKeyCredential(token));

  const response = await client.path("/chat/completions").post({
    body: {
      messages: [
        { role: "system", content: "You are a web designer assistant." },
        {
          role: "user",
          content: [
            { type: "text", text: "Convierte este boceto en HTML y CSS:" },
            {
              type: "image_url",
              image_url: {
                url: getImageDataUrl("contoso_layout_sketch.jpg", "jpg"),
                details: "boceto de página de inicio de Contoso"
              }
            }
          ]
        }
      ],
      model: modelName
    }
  });

  if (isUnexpected(response)) {
    throw response.body.error;
  }

  console.log("Respuesta del modelo:\n", response.body.choices[0].message.content);
}

main().catch(err => {
  console.error("El ejemplo encontró un error:", err);
  process.exit(1);
});
