import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';

const clave = process.env.NVIDIA_API_KEY?.trim();

if (!clave) {
  console.error('Falta NVIDIA_API_KEY. Añade tu clave de NVIDIA al archivo .env.');
  process.exitCode = 1;
} else {
  try {
    const respuesta = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clave}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Read the traffic sign in this image. What does it say, and what color is the sign?' },
            { type: 'image_url', image_url: { url: 'https://assets.ngc.nvidia.com/products/api-catalog/phi-3-5-vision/example1a.jpg' } }
          ]
        }],
        temperature: 1,
        top_p: 0.95,
        max_tokens: 16384,
        parallel_tool_calls: true,
        seed: 42,
        chat_template_kwargs: { enable_thinking: true },
        stream: true
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!respuesta.ok || !respuesta.body) {
      throw new Error(`NVIDIA respondió con HTTP ${respuesta.status}.`);
    }

    const lineas = createInterface({ input: Readable.fromWeb(respuesta.body), crlfDelay: Infinity });
    let recibida = false;
    for await (const linea of lineas) {
      if (!linea.startsWith('data:')) continue;
      const datos = linea.slice(5).trim();
      if (!datos || datos === '[DONE]') continue;

      const evento = JSON.parse(datos);
      if (evento.error) throw new Error('NVIDIA interrumpió la respuesta.');

      const texto = evento.choices?.[0]?.delta?.content;
      if (texto) {
        process.stdout.write(texto);
        recibida = true;
      }
    }

    if (!recibida) throw new Error('NVIDIA no devolvió texto.');
    process.stdout.write('\n');
  } catch (error) {
    console.error(`No se pudo completar la prueba: ${error.message}`);
    process.exitCode = 1;
  }
}
