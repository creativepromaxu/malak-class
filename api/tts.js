const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");

module.exports = async function handler(req, res) {
  try {
    const text = String(req.query.text || "").trim().slice(0, 120);
    const slow = req.query.slow === "1";

    if (!text) {
      res.status(400).json({ error: "Missing text" });
      return;
    }

    const tts = new MsEdgeTTS();
    // صوت JennyNeural الأمريكي الدافئ والمناسب لتعليم الأطفال
    await tts.setMetadata(
      "en-US-JennyNeural",
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );

    const rate = slow ? "-25%" : "0%";
    const { audioStream } = tts.toStream(text, { rate });

    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    const audioBuffer = Buffer.concat(chunks);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    res.status(200).send(audioBuffer);
  } catch (err) {
    res.status(500).json({ error: "TTS failed" });
  }
};
