// src/pages/About.jsx
import React, { useState, useEffect } from "react";
import "./About.css";

const words = [
  "Growth",
  "Inspiration",
  "Inspiration",
  "Ambition",
  "Optimism",
  "Tenacity",
  "Jumpstart",
  "Achievement",
  "Motivation",
  "Excellence",
  "Success",
];

const About = () => {
  const [visibleWords, setVisibleWords] = useState([]);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setVisibleWords((prev) => [...prev, words[index]]);
      index++;
      if (index === words.length) {
        clearInterval(interval);
        // 最后显示段落文字
        setTimeout(() => setShowText(true), 500);
      }
    }, 400); // 每 400ms 出现一个单词
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="wc">
      <h2>🦍 关于GIAOTJAMES 🦀</h2>
      <div className="word-container">
        {visibleWords.map((word, i) => (
          <span key={`${word}-${i}`} className="word-animation">
            {word}
          </span>
        ))}
      </div>
      {showText && (
        <p className="about-text">
          🌻我们的团队秉承 Growth（成长）与
          Inspiration（启发）的精神，不断追求卓越与创新。每一位成员都怀揣
          Ambition（抱负）和 Optimism（乐观），勇敢面对挑战，携手共进。👑
          <br />
          🌻我们坚信 Tenacity（坚韧）和
          Jumpstart（激励行动）的力量，在工作中持续探索解决方案，实现每一个目标。团队注重
          Achievement（成就）和
          Motivation（积极性），让每个人都能在协作中成长。👑
          <br />
          🌻最终，我们追求 Excellence（卓越）与
          Success（成功），不仅提升系统本身的价值，也为使用者带来最佳体验。GIAOTJAMES
          不只是一个名字，更是一种信念和承诺。👑
        </p>
      )}
    </div>
  );
};

export default About;
