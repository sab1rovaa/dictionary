import React, { useState } from 'react';
import './App.css';

function App() {
  const [word, setWord] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  // HTML kodlarni matnga aylantiruvchi funksiya (Masalan: &#39; -> ')
  const decodeHTML = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  const search = async () => {
    if (!word) return;
    setLoading(true);
    try {
      // 1. Inglizcha ma'noni olish
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      const result = await res.json();
      
      if (result.title) {
        setData({ error: "So'z topilmadi!" });
      } else {
        const mainData = result[0];
        const englishDef = mainData.meanings[0].definitions[0].definition;

        // 2. O'zbekchaga tarjima qilish
        const transRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(englishDef)}&langpair=en|uz`);
        const transData = await transRes.json();
        
        // 3. Tarjimani tozalash (decode qilish)
        const translatedText = decodeHTML(transData.responseData.translatedText);

        setData({
          word: mainData.word,
          phonetic: mainData.phonetic || "",
          definitionEn: englishDef,
          definitionUz: translatedText,
          audio: mainData.phonetics.find(p => p.audio)?.audio
        });
      }
    } catch (err) {
      setData({ error: "Xatolik yuz berdi! Internetni tekshiring." });
    }
    setLoading(false);
  };

  return (
    <div className="dict-card fade-in">
      <h1 className="dict-title">Lug'at 📖</h1>
      <div className="search-box">
        <input 
          placeholder="Inglizcha so'z..." 
          value={word}
          onChange={(e) => setWord(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
        />
        <button onClick={search} disabled={loading}>
          {loading ? "..." : "Qidirish"}
        </button>
      </div>

      {data && !data.error && (
        <div className="word-info">
          <div className="word-header">
            <h2>{data.word}</h2>
            <span className="phonetic">{data.phonetic}</span>
            {data.audio && (
              <button className="audio-btn" onClick={() => new Audio(data.audio).play()}>🔊</button>
            )}
          </div>
          
          <div className="meaning-section">
            <h4>English Meaning:</h4>
            <p>{data.definitionEn}</p>
          </div>

          <div className="meaning-section uzbek">
            <h4>O'zbekcha ma'nosi:</h4>
            <p>{data.definitionUz}</p>
          </div>
        </div>
      )}

      {data?.error && <p className="error-msg">{data.error}</p>}
    </div>
  );
}

export default App;