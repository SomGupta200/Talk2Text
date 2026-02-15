import React, { useState, useEffect } from "react";
import { Mic, Stop, ContentCopy, Clear, Replay } from "@mui/icons-material";

function App() {
  const [ourText, setOurText] = useState("");
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [pitch, setPitch] = useState(1);
  const [rate, setRate] = useState(1);
  const [copied, setCopied] = useState(false);
  const [listening, setListening] = useState(false);
  const [history, setHistory] = useState([]);

  let recognition;
  if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
  }

  useEffect(() => {
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  }, []);

  const handleSpeak = () => {
    if (!ourText.trim()) return;
    const msg = new SpeechSynthesisUtterance();
    msg.text = ourText;
    msg.pitch = pitch;
    msg.rate = rate;
    if (selectedVoice) msg.voice = selectedVoice;
    window.speechSynthesis.speak(msg);

    setHistory((prev) => [...prev, ourText]);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(ourText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setOurText("");
  };

  const startListening = () => {
    if (!recognition) return;
    setListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setOurText(transcript);
    };
  };

  const stopListening = () => {
    if (!recognition) return;
    setListening(false);
    recognition.stop();
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#EAE6D2] p-4">
      <div className="w-full max-w-md bg-[#FBFBFB] rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
          🎙️ Talk2Text
        </h2>

        <textarea
          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 mb-4 resize-none"
          rows={4}
          placeholder="Type or speak something..."
          value={ourText}
          onChange={(e) => setOurText(e.target.value)}
        />

        {/* Voice Tone Controls */}
        <select
          className="w-full mb-4 p-2 border rounded-lg"
          onChange={(e) =>
            setSelectedVoice(voices.find((v) => v.name === e.target.value))
          }
        >
          <option value="">Default Voice</option>
          {voices.map((voice, i) => (
            <option key={i} value={voice.name}>
              {voice.name} ({voice.lang})
            </option>
          ))}
        </select>

        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium">Pitch</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium">Rate</label>
            <input
              type="range"
              min="0.1"
              max="2"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Listening Controls */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={startListening}
            disabled={listening}
            className={`flex-1 flex items-center justify-center gap-2 py-3 font-semibold rounded-lg shadow-md transition ${
              listening
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-purple-600 hover:bg-purple-700 text-white"
            }`}
          >
            <Mic fontSize="small" /> {listening ? "Listening..." : "Start Listening"}
          </button>

          <button
            onClick={stopListening}
            disabled={!listening}
            className={`flex-1 flex items-center justify-center gap-2 py-3 font-semibold rounded-lg shadow-md transition ${
              !listening
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-red-600 hover:bg-red-700 text-white"
            }`}
          >
            <Stop fontSize="small" /> Stop Listening
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={handleSpeak}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition"
          >
            Speak
          </button>

          <button
            onClick={handleCopy}
            className={`flex-1 flex items-center justify-center gap-2 py-3 font-semibold rounded-lg shadow-md transition ${
              copied ? "bg-green-500 text-white" : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {copied ? "Copied!" : "Copy"}
          </button>

          <button
            onClick={handleClear}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition"
          >
            Clear
          </button>
        </div>

        {/* History Log */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-2">History Log</h3>
          {history.length === 0 ? (
            <p className="text-gray-500 text-sm">No history yet.</p>
          ) : (
            <ul className="space-y-2 max-h-40 overflow-y-auto">
              {history.map((item, index) => (
                <li
                  key={index}
                  className="flex justify-between items-center bg-gray-100 rounded-lg p-2"
                >
                  <span className="text-sm text-gray-700 truncate">{item}</span>
                  <button
                    onClick={() => {
                      setOurText(item);
                      const msg = new SpeechSynthesisUtterance(item);
                      msg.pitch = pitch;
                      msg.rate = rate;
                      if (selectedVoice) msg.voice = selectedVoice;
                      window.speechSynthesis.speak(msg);
                    }}
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    <Replay fontSize="small" /> Replay
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;