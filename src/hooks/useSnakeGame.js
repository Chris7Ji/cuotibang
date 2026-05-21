import { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 15;
const INITIAL_SPEED = 300;

function getRandomPos() {
  const limit = Math.floor(GRID_SIZE / 2);
  return {
    x: Math.floor(Math.random() * GRID_SIZE) - limit,
    y: Math.floor(Math.random() * GRID_SIZE) - limit,
    z: Math.floor(Math.random() * GRID_SIZE) - limit,
  };
}

export function useSnakeGame() {
  const [snake, setSnake] = useState([{ x: 0, y: 0, z: 0 }]);
  const [food, setFood] = useState(getRandomPos());
  const [dir, setDir] = useState({ x: 0, y: 0, z: -1 });
  const [gameOver, setGameOver] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const dirRef = useRef(dir);
  const nextDirRef = useRef(dir);

  useEffect(() => {
    dirRef.current = dir;
  }, [dir]);

  const startGame = () => {
    setSnake([{ x: 0, y: 0, z: 0 }]);
    setDir({ x: 0, y: 0, z: -1 });
    nextDirRef.current = { x: 0, y: 0, z: -1 };
    setFood(getRandomPos());
    setGameOver(false);
    setPlaying(true);
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  const changeDirection = useCallback((newDir) => {
    const current = nextDirRef.current;
    
    // Check if new direction is opposite to current pending direction to prevent 180 degree turns
    // Also prevent zero direction (staying still is not allowed)
    if (newDir.x === -current.x && newDir.x !== 0) return;
    if (newDir.y === -current.y && newDir.y !== 0) return;
    if (newDir.z === -current.z && newDir.z !== 0) return;

    // Check against the literal current movement state as well
    const realCurrent = dirRef.current;
    if (newDir.x === -realCurrent.x && newDir.x !== 0) return;
    if (newDir.y === -realCurrent.y && newDir.y !== 0) return;
    if (newDir.z === -realCurrent.z && newDir.z !== 0) return;

    nextDirRef.current = newDir;
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Prevent default scrolling for Space and Arrows
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      if (!playing) {
        if (e.code === 'Enter' || e.code === 'Space') {
          startGame();
        }
        return;
      }
      
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          changeDirection({ x: 0, y: 0, z: -1 }); // Forward (into screen)
          break;
        case 'ArrowDown':
        case 'KeyS':
          changeDirection({ x: 0, y: 0, z: 1 }); // Backward (out of screen)
          break;
        case 'ArrowLeft':
        case 'KeyA':
          changeDirection({ x: -1, y: 0, z: 0 }); // Left
          break;
        case 'ArrowRight':
        case 'KeyD':
          changeDirection({ x: 1, y: 0, z: 0 }); // Right
          break;
        case 'Space':
          changeDirection({ x: 0, y: 1, z: 0 }); // Up
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyC':
          changeDirection({ x: 0, y: -1, z: 0 }); // Down
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playing, changeDirection]);

  useEffect(() => {
    if (!playing || gameOver) return;

    let mounted = true;

    const moveSnake = () => {
      if (!mounted) return;

      setSnake((prev) => {
        const head = prev[0];
        const currentDir = nextDirRef.current;
        setDir(currentDir); // Apply the resolved direction

        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y,
          z: head.z + currentDir.z,
        };

        const limit = Math.floor(GRID_SIZE / 2);
        
        // Wall Collision
        if (
          Math.abs(newHead.x) > limit ||
          Math.abs(newHead.y) > limit ||
          Math.abs(newHead.z) > limit
        ) {
          setGameOver(true);
          setPlaying(false);
          return prev;
        }

        // Self Collision
        if (prev.some((segment) => segment.x === newHead.x && segment.y === newHead.y && segment.z === newHead.z)) {
          setGameOver(true);
          setPlaying(false);
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Food 먹기
        if (newHead.x === food.x && newHead.y === food.y && newHead.z === food.z) {
          setScore((s) => s + 10);
          setFood(getRandomPos());
          setSpeed((s) => Math.max(80, s - 5)); // Gradually increase speed
          // Do not pop the tail, making the snake longer
        } else {
          newSnake.pop(); // Remove tail
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, speed);
    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, [playing, gameOver, food, speed]);

  return { snake, food, dir, gameOver, playing, score, startGame, GRID_SIZE };
}
