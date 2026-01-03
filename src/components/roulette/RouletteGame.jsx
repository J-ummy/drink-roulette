import React, { useState, useEffect } from 'react';
import '../../styles/roulette.css';

// 背景圖片陣列（每 7 秒自動輪播）
const BACKGROUND_IMAGES = [
  '/backgrounds/bg1.jpg',
  '/backgrounds/bg2.jpg',
  '/backgrounds/bg3.jpg'
];

// 預設顏色陣列（用於轉盤扇形）
const DEFAULT_COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9F43', 
  '#A8D8EA', '#FF85A2', '#95E1D3', '#F38181',
  '#AA96DA', '#FCBAD3', '#FFD93D', '#6BCB77'
];

const RouletteGame = () => {
  const [drinks, setDrinks] = useState(['50嵐', '可不可', '迷客夏', 'CoCo', '清心福全', '麻古茶坊']);
  const [newDrink, setNewDrink] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState(null);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [nextBgIndex, setNextBgIndex] = useState(null);
  const [nextBgOpacity, setNextBgOpacity] = useState(0);
  const [showDrinkEditor, setShowDrinkEditor] = useState(false);

  // 從 localStorage 讀取飲料列表
  useEffect(() => {
    try {
      const saved = localStorage.getItem('roulette_drinks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDrinks(parsed);
        }
      }
    } catch (e) {
      console.error('無法讀取儲存的飲料列表:', e);
    }
  }, []);

  // 儲存飲料列表到 localStorage
  useEffect(() => {
    if (drinks.length > 0) {
      try {
        localStorage.setItem('roulette_drinks', JSON.stringify(drinks));
      } catch (e) {
        console.error('無法儲存飲料列表:', e);
      }
    }
  }, [drinks]);

  // 背景圖片自動輪播（每 7 秒切換一次，帶淡入淡出效果）
  useEffect(() => {
    if (BACKGROUND_IMAGES.length <= 1) return;

    const interval = setInterval(() => {
      const newIndex = (currentBgIndex + 1) % BACKGROUND_IMAGES.length;
      setNextBgIndex(newIndex);
      setNextBgOpacity(0);

      // 使用 requestAnimationFrame 確保狀態更新後再開始動畫
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setNextBgOpacity(1);
        });
      });

      // 動畫完成後切換
      setTimeout(() => {
        setCurrentBgIndex(newIndex);
        setNextBgIndex(null);
        setNextBgOpacity(0);
      }, 800);
    }, 7000);

    return () => clearInterval(interval);
  }, [currentBgIndex]);

  // 新增飲料
  const addDrink = () => {
    const trimmed = newDrink.trim();
    if (trimmed && !drinks.includes(trimmed)) {
      setDrinks([...drinks, trimmed]);
      setNewDrink('');
    }
  };

  // 刪除飲料
  const deleteDrink = (index) => {
    if (drinks.length > 2) {
      setDrinks(drinks.filter((_, i) => i !== index));
    } else {
      alert('至少需要 2 個選項才能運轉轉盤！');
    }
  };

  // 根據最終旋轉角度反推出命中的 index（Single Source of Truth）
  const getIndexFromRotation = (finalRotationDeg, segmentCount, offsetDeg = 0) => {
    // 正規化角度到 0~359
    const normalizedRotation = ((finalRotationDeg % 360) + 360) % 360;
    
    // 計算指針命中的角度：hit = (360 - rot + offsetDeg) % 360
    const hit = (360 - normalizedRotation + offsetDeg) % 360;
    
    // 計算 index
    const segmentAngle = 360 / segmentCount;
    const index = Math.floor(hit / segmentAngle);
    
    // 確保 index 在有效範圍內
    return index >= segmentCount ? segmentCount - 1 : index;
  };

  // 開始轉盤
  const spin = () => {
    if (spinning || drinks.length < 2) return;

    setSpinning(true);
    setResult(null);

    // 計算最終旋轉角度（至少轉 6-8 圈 + 隨機角度，機率平均）
    const extraTurns = 360 * (6 + Math.random() * 2); // 6~8圈
    const randomAngle = Math.random() * 360; // 0~360度，均勻隨機
    const finalRotation = rotation + extraTurns + randomAngle;

    setRotation(finalRotation);

    // 動畫結束後，根據最終 rotation 角度反推結果 index
    setTimeout(() => {
      setSpinning(false);
      
      // 使用 helper 函數計算結果 index
      // 如果永遠差一格，可用 +segmentAngle 或 -segmentAngle 校正 offsetDeg
      const offsetDeg = 0;
      const resultIndex = getIndexFromRotation(finalRotation, drinks.length, offsetDeg);
      
      // Debug log（可註解掉）
      // console.log('finalRotation:', finalRotation, 'normalized:', ((finalRotation % 360) + 360) % 360, 'index:', resultIndex, 'result:', drinks[resultIndex]);
      
      setResult(drinks[resultIndex]);
    }, 4000);
  };

  // 重置轉盤
  const reset = () => {
    if (spinning) return;
    setRotation(0);
    setResult(null);
  };

  // SVG dividers - 生成扇形分隔線（使用 viewBox 確保縮放正確）
  const generateSegmentLines = () => {
    if (drinks.length === 0) return null;
    
    const angleStep = 360 / drinks.length;
    const centerX = 50;
    const centerY = 50;
    const radius = 48; // 從中心到邊緣的距離（接近但不到邊緣）
    
    return drinks.map((_, index) => {
      const angle = index * angleStep;
      // 從中心 (50, 50) 畫到圓周
      // 使用旋轉變換，線從 (50, 2) 開始（上方），然後旋轉角度
      return (
        <line
          key={`line-${index}`}
          x1={centerX}
          y1={centerY}
          x2={centerX}
          y2={centerY - radius}
          stroke="rgba(255, 255, 255, 0.55)"
          strokeWidth="0.8"
          vectorEffect="non-scaling-stroke"
          transform={`rotate(${angle} ${centerX} ${centerY})`}
        />
      );
    });
  };

  const segmentAngle = drinks.length > 0 ? 360 / drinks.length : 0;
  const activeBgImage = BACKGROUND_IMAGES[currentBgIndex] || BACKGROUND_IMAGES[0];
  const nextBgImage = nextBgIndex !== null ? BACKGROUND_IMAGES[nextBgIndex] : null;

  return (
    <>
      {/* 背景圖片 - 全屏固定（當前顯示的背景） */}
      <div 
        className="roulette-background"
        style={{
          backgroundImage: `url(${activeBgImage})`,
          opacity: nextBgImage ? 1 - nextBgOpacity : 1,
          transition: 'opacity 800ms ease-in-out'
        }}
      />
      
      {/* 背景圖片 - 下一張要顯示的背景（淡入） */}
      {nextBgImage && (
        <div 
          className="roulette-background"
          style={{
            backgroundImage: `url(${nextBgImage})`,
            opacity: nextBgOpacity,
            transition: 'opacity 800ms ease-in-out',
            zIndex: 1
          }}
        />
      )}

      {/* 飲料選項管理區域切換按鈕 */}
      <button
        className="drink-editor-toggle"
        onClick={() => setShowDrinkEditor(!showDrinkEditor)}
        disabled={spinning}
      >
        {showDrinkEditor ? '✖ 關閉設定' : '🍹 飲料設定'}
      </button>

      {/* 飲料選項管理區域 */}
      <div className={`drinks-manager ${showDrinkEditor ? 'drinks-manager-open' : ''}`}>
        <div className="drinks-input-container">
          <input
            type="text"
            className="drinks-input"
            placeholder="輸入飲料店名稱..."
            value={newDrink}
            onChange={(e) => setNewDrink(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                addDrink();
              }
            }}
            disabled={spinning}
          />
          <button
            className="add-drink-btn"
            onClick={addDrink}
            disabled={spinning || !newDrink.trim()}
          >
            新增
          </button>
        </div>
        <div className="drinks-list">
          {drinks.map((drink, index) => (
            <div key={index} className="drink-item">
              <span>{drink}</span>
              <button
                className="delete-drink-btn"
                onClick={() => deleteDrink(index)}
                disabled={spinning || drinks.length <= 2}
              >
                刪除
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 轉盤容器 - 固定在畫面正中央 */}
      <div className="roulette-container">
        <div className="wheel-wrapper">
          {/* 指針 */}
          <div className="wheel-pointer">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M12 22L4 2L20 2L12 22Z" fill="#DC2626" stroke="white" strokeWidth="2"/>
            </svg>
          </div>

          {/* 轉盤本體（透明設計） */}
          <div
            className="wheel-circle"
            style={{
              background: 'transparent',
              transform: `rotate(${rotation}deg)`,
              transitionDuration: spinning ? '4s' : '0s',
            }}
          >
            {/* SVG dividers - 扇形分隔線（從中心射向邊緣） */}
            <svg
              viewBox="0 0 100 100"
              className="wheel-dividers"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none'
              }}
            >
              {generateSegmentLines()}
            </svg>
            
            {/* 飲料名稱文字 */}
            {drinks.map((drink, index) => (
              <div
                key={index}
                className="wheel-text"
                style={{
                  transform: `rotate(${index * segmentAngle + segmentAngle / 2}deg) translateY(10px)`,
                }}
              >
                {drink}
              </div>
            ))}
          </div>

          {/* 中心點 */}
          <div className="wheel-center" />
        </div>

        {/* 控制按鈕 */}
        <div className="control-buttons">
          <button
            className="spin-btn"
            onClick={spin}
            disabled={spinning || drinks.length < 2}
          >
            {spinning ? '轉動中...' : '開始轉盤'}
          </button>
          <button
            className="reset-btn"
            onClick={reset}
            disabled={spinning}
          >
            重置
          </button>
        </div>
      </div>

      {/* 結果彈窗 */}
      {result && (
        <div className="result-modal" onClick={() => setResult(null)}>
          <div className="result-content" onClick={(e) => e.stopPropagation()}>
            <div className="result-title">🎉 結果出爐 🎉</div>
            <div className="result-text">{result}</div>
            <button className="close-btn" onClick={() => setResult(null)}>
              再玩一次
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default RouletteGame;
