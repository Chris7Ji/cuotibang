import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, RefreshCw, CheckCircle, Sparkles, AlertCircle, FileText, ScanLine, RotateCcw, ZoomIn, Zap } from 'lucide-react';
import { API_BASE_URL } from '../config/api';
import { detectQuestionRegionFromImageData } from '../utils/questionRegion';

const PRESET_QUESTIONS = [
  {
    id: 'math-1',
    subject: '数学',
    title: '高中数学：二次函数极值',
    textInput: '已知函数 f(x) = x^2 - 4x + 3 在区间 [1, 4] 上的最大值和最小值。',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%231a2439"/><path d="M 50 120 L 250 120 M 60 130 L 60 20" stroke="%2394a3b8" stroke-width="1.5"/><path d="M 60 120 Q 150 -10 240 120" fill="none" stroke="%236366f1" stroke-width="2.5"/><text x="80" y="40" fill="%23f8fafc" font-size="12">f(x) = x² - 4x + 3</text><text x="65" y="115" fill="%2394a3b8" font-size="10">O</text></svg>',
    mockResponse: {
      questionText: '已知函数 \\(f(x) = x^2 - 4x + 3\\) 在区间 \\([1, 4]\\) 上的最大值和最小值。',
      subject: '数学',
      grade: '高一',
      knowledgePoints: ['二次函数的性质', '区间最值问题', '配方法'],
      difficulty: '中等',
      analysis: '这道题考查闭区间上二次函数的最值问题。核心思路是利用配方法确定对称轴的位置，然后分析对称轴是否在给定区间内，进而根据二次函数的单调性求解。',
      explanationSteps: [
        {
          step: 1,
          title: '配方并求出对称轴',
          content: '对解析式进行配方：\\(f(x) = x^2 - 4x + 3 = (x-2)^2 - 1\\)。由此可知，二次函数的图象是开口向上的抛物线，其顶点坐标为 \\((2, -1)\\)，对称轴为直线 \\(x = 2\\)。'
        },
        {
          step: 2,
          title: '判断对称轴是否在区间内',
          content: '给定的区间是 \\([1, 4]\\)。对称轴 \\(x = 2\\) 显然在区间 \\([1, 4]\\) 内。'
        },
        {
          step: 3,
          title: '求解区间最值',
          content: '因为抛物线开口向上，当 \\(x = 2\\)（即顶点处）时，函数取得最小值：\\(f(2) = -1\\)。在区间 \\([1, 4]\\) 上，距离对称轴 \\(x = 2\\) 较远端点为 \\(x = 4\\)，当 \\(x = 4\\) 时，函数取得最大值：\\(f(4) = 4^2 - 4\\times4 + 3 = 3\\)。'
        },
        {
          step: 4,
          title: '总结结论',
          content: '因此，函数在区间 \\([1, 4]\\) 上的最小值为 \\(-1\\)，最大值为 \\(3\\)。'
        }
      ],
      correctAnswer: '最小值为 -1，最大值为 3'
    }
  },
  {
    id: 'physics-1',
    subject: '物理',
    title: '初中物理：电路欧姆定律',
    textInput: '在如图所示的电路中，电源电压恒为 6V。定值电阻 R1 = 10Ω，滑动变阻器 R2 的最大阻值为 20Ω。求电流表的最小示数。',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%231a2439"/><rect x="50" y="30" width="200" height="80" fill="none" stroke="%2394a3b8" stroke-width="1.5"/><circle x="150" y="30" r="10" fill="%231a2439" stroke="%2394a3b8"/><text x="145" y="34" fill="%2394a3b8" font-size="12">V</text><rect x="90" y="105" width="40" height="10" fill="none" stroke="%2394a3b8"/><text x="100" y="100" fill="%2394a3b8" font-size="10">R1</text><path d="M 180 110 L 220 110 M 200 110 L 200 100 L 210 100" stroke="%2394a3b8" stroke-width="1.5"/><text x="195" y="90" fill="%2394a3b8" font-size="10">R2</text></svg>',
    mockResponse: {
      questionText: '在串联电路中，电源电压恒为 \\(U = 6\\text{V}\\)。定值电阻 \\(R_1 = 10\\Omega\\)，滑动变阻器 \\(R_2\\) 的最大阻值为 \\(20\\Omega\\)。当滑动变阻器的滑片移至最大阻值处时，求电路中电流表的最小示数。',
      subject: '物理',
      grade: '初三',
      knowledgePoints: ['欧姆定律', '串联电路电阻规律', '动态电路分析'],
      difficulty: '容易',
      analysis: '定值电阻和滑动变阻器串联。要使电路中的电流表示数（即电路电流）最小，根据欧姆定律 \\(I = \\frac{U}{R}\\)，在电源电压恒定的情况下，需要使电路的总电阻 \\(R\\) 达到最大。',
      explanationSteps: [
        {
          step: 1,
          title: '计算电路最大总电阻',
          content: '滑动变阻器和定值电阻串联，当变阻器滑片滑到最右端（最大阻值处）时，电路总电阻最大：\\(R_{\\text{max}} = R_1 + R_2 = 10\\Omega + 20\\Omega = 30\\Omega\\)。'
        },
        {
          step: 2,
          title: '应用欧姆定律求最小电流',
          content: '根据欧姆定律公式 \\(I_{\\text{min}} = \\frac{U}{R_{\\text{max}}}\\)，代入数据得：\\(I_{\\text{min}} = \\frac{6\\text{V}}{30\\Omega} = 0.2\\text{A}\\)。'
        }
      ],
      correctAnswer: '电流表最小示数为 0.2A'
    }
  },
  {
    id: 'geo-1',
    subject: '地理',
    title: '高中地理：昼夜长短变化规律',
    textInput: '当太阳直射点位于北半球并向北移动时，北京和广州的昼夜长短情况以及变化趋势是怎样的？',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%231a2439"/><circle cx="150" cy="75" r="40" fill="none" stroke="%2338bdf8" stroke-width="2"/><line x1="150" y1="20" x2="150" y2="130" stroke="%2394a3b8" stroke-dasharray="4"/><line x1="90" y1="75" x2="210" y2="75" stroke="%23e2e8f0" stroke-width="1.5"/><line x1="80" y1="40" x2="220" y2="110" stroke="%23f43f5e" stroke-width="2"/><text x="160" y="45" fill="%23f43f5e" font-size="10">黄道面斜交</text></svg>',
    mockResponse: {
      questionText: '当太阳直射点位于北半球并向北移动时，阐述北京和广州两座城市的昼夜长短情况及其变化趋势。',
      subject: '地理',
      grade: '高二',
      knowledgePoints: ['地球公转运动', '太阳直射点移动规律', '昼夜长短的变化'],
      difficulty: '中等',
      analysis: '本题考查地球公转引起的昼夜长短变化。太阳直射点在哪个半球，哪个半球就昼长夜短，且纬度越高昼越长；太阳直射点向哪个方向移动，哪个半球的昼就渐长。',
      explanationSteps: [
        {
          step: 1,
          title: '分析昼夜长短“现状”',
          content: '因为太阳直射点位于北半球，北半球各纬度均昼长夜短。所以此时北京和广州两地均表现为“昼长夜短”。另外，因北京纬度高于广州，此时北京的白昼时间比广州更长。'
        },
        {
          step: 2,
          title: '分析昼长变化“趋势”',
          content: '由于太阳直射点正“向北移动”，北半球各地的白昼长度将逐渐变长，黑夜逐渐变短。因此北京和广州的白昼时间都在继续增长，直至夏至日达到最长。'
        }
      ],
      correctAnswer: '两地均昼长夜短，且白昼时间正在逐渐变长；北京白昼时间长于广州。'
    }
  },
  {
    id: 'art-1',
    subject: '美术',
    title: '小学美术：色彩学三原色',
    textInput: '在色彩的三原色原理中，将红色与蓝色等量混合，以及将黄色与蓝色等量混合，分别会得到什么颜色？',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%231a2439"/><circle cx="120" cy="65" r="30" fill="%23ef4444" fill-opacity="0.7"/><circle cx="180" cy="65" r="30" fill="%233b82f6" fill-opacity="0.7"/><circle cx="150" cy="95" r="30" fill="%23eab308" fill-opacity="0.7"/><text x="80" y="25" fill="%2394a3b8" font-size="10">原色混合演示图</text></svg>',
    mockResponse: {
      questionText: '在色彩的三原色原理中，将红色与蓝色等量混合，以及将黄色与蓝色等量混合，分别会得到什么间色？',
      subject: '美术',
      grade: '小学四年级',
      knowledgePoints: ['三原色与三间色', '色彩学基础', '混色规律'],
      difficulty: '容易',
      analysis: '考查小学阶段美术常识中关于颜料混合产生间色的基础色彩学知识。三原色为红、黄、蓝，两两等量混合产生间色。',
      explanationSteps: [
        {
          step: 1,
          title: '原色与间色定义',
          content: '三原色是指红、黄、蓝三种不能由其他颜色调配出来的基本色。由两种原色等量混合调配出来的颜色称为间色。'
        },
        {
          step: 2,
          title: '推算颜色混合结果',
          content: '根据混色公式：红色 + 蓝色 = 紫色；黄色 + 蓝色 = 绿色。红色 + 黄色则等于橙色。'
        }
      ],
      correctAnswer: '红色与蓝色等量混合得到紫色；黄色与蓝色等量混合得到绿色。'
    }
  }
];

export default function CameraCapture({ apiConfig, settings, onQuestionArchived }) {
  const [image, setImage] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLiveCamera, setIsLiveCamera] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [subject, setSubject] = useState('数学');
  const [questionRegion, setQuestionRegion] = useState(null);
  const [detectionStatus, setDetectionStatus] = useState('idle');
  const [cameraDevices, setCameraDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [activeDeviceId, setActiveDeviceId] = useState('');
  const [activeCameraLabel, setActiveCameraLabel] = useState('');
  const [cameraFacing, setCameraFacing] = useState('environment');
  const [cameraStatus, setCameraStatus] = useState('');
  const [zoomCapability, setZoomCapability] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [supportsTorch, setSupportsTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  
  const [previewQuestion, setPreviewQuestion] = useState(null);
  
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  const stopCameraStream = () => {
    const stream = streamRef.current || videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (!image) {
      setQuestionRegion(null);
      setDetectionStatus('idle');
      return undefined;
    }

    let cancelled = false;
    setQuestionRegion(null);
    setDetectionStatus('detecting');

    detectQuestionRegion(image)
      .then((region) => {
        if (cancelled) return;
        setQuestionRegion(region);
        setDetectionStatus('ready');
      })
      .catch((error) => {
        console.error(error);
        if (cancelled) return;
        setQuestionRegion({
          x: 0.08,
          y: 0.12,
          width: 0.84,
          height: 0.68,
          confidence: 0.35,
          method: 'fallback'
        });
        setDetectionStatus('ready');
      });

    return () => {
      cancelled = true;
    };
  }, [image]);

  useEffect(() => {
    return () => stopCameraStream();
  }, []);

  // Trigger camera access
  const handleStartCamera = async (deviceId = selectedDeviceId, facing = cameraFacing) => {
    try {
      stopCameraStream();
      setIsLiveCamera(true);
      setIsCameraReady(false);
      setCameraStatus('正在调用后置高清摄像头...');
      setZoomCapability(null);
      setSupportsTorch(false);
      setTorchOn(false);
      setErrorMsg('');
      const stream = await openCameraStream(deviceId, facing);
      streamRef.current = stream;
      await refreshCameraDevices();
      await applyCameraOptimizations(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = async () => {
          try {
            await videoRef.current.play();
            setIsCameraReady(true);
            setCameraStatus('摄像头已启动，正在使用系统自动对焦');
          } catch (error) {
            console.error(error);
            setErrorMsg('摄像头已授权，但视频预览启动失败，请重试或改用相册上传。');
          }
        };
      }
    } catch (err) {
      console.error(err);
      setIsLiveCamera(false);
      setIsCameraReady(false);
      setCameraStatus('');
      setErrorMsg('无法访问摄像头，建议使用下方的“本地文件上传”或“快捷试题模拟”进行体验。');
    }
  };

  const openCameraStream = async (deviceId, facing) => {
    const baseConstraints = {
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: { ideal: 30, max: 60 }
    };

    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: deviceId
          ? { ...baseConstraints, deviceId: { exact: deviceId } }
          : { ...baseConstraints, facingMode: { ideal: facing } }
      });
    } catch (error) {
      if (deviceId) {
        setSelectedDeviceId('');
        return navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { ...baseConstraints, facingMode: { ideal: 'environment' } }
        });
      }
      throw error;
    }
  };

  const refreshCameraDevices = async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter(device => device.kind === 'videoinput');
    setCameraDevices(videoInputs);
    return videoInputs;
  };

  const applyCameraOptimizations = async (stream) => {
    const track = stream.getVideoTracks()[0];
    if (!track) return;

    const capabilities = track.getCapabilities ? track.getCapabilities() : {};
    const settings = track.getSettings ? track.getSettings() : {};
    setActiveDeviceId(settings.deviceId || '');
    setActiveCameraLabel(track.label || settings.deviceId || '后置摄像头');

    const advanced = [];
    if (Array.isArray(capabilities.focusMode)) {
      if (capabilities.focusMode.includes('continuous')) {
        advanced.push({ focusMode: 'continuous' });
      } else if (capabilities.focusMode.includes('single-shot')) {
        advanced.push({ focusMode: 'single-shot' });
      }
    }
    if (Array.isArray(capabilities.exposureMode) && capabilities.exposureMode.includes('continuous')) {
      advanced.push({ exposureMode: 'continuous' });
    }
    if (Array.isArray(capabilities.whiteBalanceMode) && capabilities.whiteBalanceMode.includes('continuous')) {
      advanced.push({ whiteBalanceMode: 'continuous' });
    }

    if (advanced.length) {
      try {
        await track.applyConstraints({ advanced });
      } catch (error) {
        console.warn('Camera focus/exposure optimization not supported:', error);
      }
    }

    if (capabilities.zoom && Number.isFinite(capabilities.zoom.min) && Number.isFinite(capabilities.zoom.max)) {
      const min = capabilities.zoom.min;
      const max = capabilities.zoom.max;
      const step = capabilities.zoom.step || 0.1;
      const idealZoom = clampNumber(Math.max(min, Math.min(max, 1.35)), min, max);
      setZoomCapability({ min, max, step });
      setZoomLevel(idealZoom);
      if (max > min) {
        try {
          await track.applyConstraints({ advanced: [{ zoom: idealZoom }] });
          setCameraStatus(`摄像头已启动，自动对焦 + ${idealZoom.toFixed(1)}x 文档变焦`);
        } catch (error) {
          console.warn('Camera zoom optimization not supported:', error);
        }
      }
    }

    if (capabilities.torch) {
      setSupportsTorch(true);
    }
  };

  const handleSwitchCamera = async () => {
    const devices = cameraDevices.length ? cameraDevices : await refreshCameraDevices();
    if (devices.length > 1) {
      const currentIndex = devices.findIndex(device => device.deviceId === activeDeviceId || device.deviceId === selectedDeviceId);
      const nextDevice = devices[(currentIndex + 1 + devices.length) % devices.length];
      setSelectedDeviceId(nextDevice.deviceId);
      await handleStartCamera(nextDevice.deviceId, cameraFacing);
      return;
    }

    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    setSelectedDeviceId('');
    await handleStartCamera('', nextFacing);
  };

  const handleZoomChange = async (event) => {
    const value = Number(event.target.value);
    setZoomLevel(value);
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track) return;

    try {
      await track.applyConstraints({ advanced: [{ zoom: value }] });
      setCameraStatus(`摄像头已启动，自动对焦 + ${value.toFixed(1)}x 文档变焦`);
    } catch (error) {
      console.warn('Camera zoom change failed:', error);
      setErrorMsg('当前浏览器不支持控制这颗摄像头的变焦，请尝试切换摄像头或使用系统浏览器。');
    }
  };

  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track) return;

    try {
      await track.applyConstraints({ advanced: [{ torch: !torchOn }] });
      setTorchOn(!torchOn);
    } catch (error) {
      console.warn('Torch toggle failed:', error);
      setErrorMsg('当前浏览器没有开放补光灯控制能力。');
    }
  };

  const handleCapture = () => {
    if (videoRef.current) {
      if (!isCameraReady) {
        setErrorMsg('摄像头仍在启动中，请稍等片刻再拍照。');
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      try {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        setErrorMsg('');
      } catch (error) {
        console.error(error);
        setErrorMsg('拍照失败，请重新打开摄像头或改用相册上传。');
        return;
      }
      
      // Stop camera stream
      stopCameraStream();
      setIsLiveCamera(false);
      setIsCameraReady(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const loadPreset = (preset) => {
    setImage(preset.imageUrl);
    setTextInput(preset.textInput);
    setSubject(preset.subject);
    setErrorMsg('');
  };

  const handleClear = () => {
    setImage(null);
    setTextInput('');
    setErrorMsg('');
    setQuestionRegion(null);
    setDetectionStatus('idle');
    stopCameraStream();
    setIsLiveCamera(false);
    setIsCameraReady(false);
    setCameraStatus('');
    setZoomCapability(null);
    setSupportsTorch(false);
    setTorchOn(false);
  };

  const handleProcessQuestion = async () => {
    if (!image && !textInput) {
      setErrorMsg('请先拍照、上传图片或在下方输入题目文字。');
      return;
    }

    setIsScanning(true);
    setErrorMsg('');

    // Simulated scanning steps for great UX
    const steps = [
      '正在读取图像数据...',
      '正在调用多模态大模型进行智能 OCR 公式文字识别...',
      '正在关联北京等省市教学大纲知识点...',
      '正在深度解析题目结构并生成解题思路...'
    ];

    let currentStep = 0;
    setScanStep(steps[currentStep]);

    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setScanStep(steps[currentStep]);
      }
    }, 700);

    try {
      // 1. Check if we should use mock simulation (if no API Key is set or if explicitly running offline)
      const useMock = !apiConfig || !apiConfig.apiKey;

      if (useMock) {
        // Wait for steps to finish + simulate delay
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Find matching mock or fallback to a dynamic math problem
        const matchingPreset = PRESET_QUESTIONS.find(p => textInput.includes(p.subject) || p.subject === subject);
        const baseResult = matchingPreset ? matchingPreset.mockResponse : PRESET_QUESTIONS[0].mockResponse;
        
        // Return a mock result cloned to avoid mutating original
        const result = {
          ...baseResult,
          id: Date.now(),
          createdAt: new Date().toISOString(),
          quizzesRun: 0,
          quizzesCorrect: 0,
          quizzesAttempted: 0
        };

         clearInterval(stepInterval);
        setIsScanning(false);
        setPreviewQuestion(result);
      } else {
        // 2. Perform Real Multi-modal OCR API call via Node.js Express server
        const bodyData = {
          image: image, // base64 URL
          questionRegion,
          textInput: textInput,
          syllabus: settings.syllabus,
          grade: settings.grade,
          subject: subject,
          apiConfig: apiConfig
        };

        const response = await fetch(`${API_BASE_URL}/api/analyze-question`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bodyData)
        });

        clearInterval(stepInterval);

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || '解析接口返回错误。');
        }

        const result = await response.json();
        
        // Format to store in database
        const wrongQuestion = {
          id: Date.now(),
          questionText: result.questionText || textInput || '无文字内容',
          subject: result.subject || subject,
          grade: result.grade || settings.grade,
          knowledgePoints: result.knowledgePoints || ['综合知识'],
          difficulty: result.difficulty || '中等',
          analysis: result.analysis || '暂无深度解析',
          explanationSteps: result.explanationSteps || [],
          correctAnswer: result.correctAnswer || '暂无明确标准答案',
          createdAt: new Date().toISOString(),
          quizzesRun: 0,
          quizzesCorrect: 0,
          quizzesAttempted: 0
        };

        setIsScanning(false);
        setPreviewQuestion(wrongQuestion);
      }
    } catch (err) {
      clearInterval(stepInterval);
      setIsScanning(false);
      setErrorMsg(err.message || '大模型错题识别失败，请检查 Node.js 代理端点是否运行。');
    }
  };

  if (previewQuestion) {
    return (
      <div className="slide-in flex flex-col gap-4 selectable-text">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Sparkles className="text-indigo-400" size={20} />
              <span>AI 识别与分类确认</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-3">
            错题拍照解析已完成！请确认智能分类信息，如有偏差可手动修正后再保存。
          </p>

          {/* Subject Correction */}
          <div className="form-group">
            <label className="form-label">科目分类</label>
            <select 
              value={previewQuestion.subject} 
              onChange={(e) => setPreviewQuestion({...previewQuestion, subject: e.target.value})}
            >
              <option value="数学">数学</option>
              <option value="语文">语文</option>
              <option value="英语">英语</option>
              <option value="物理">物理</option>
              <option value="化学">化学</option>
              <option value="地理">地理</option>
              <option value="生物">生物</option>
              <option value="历史">历史</option>
              <option value="政治">政治</option>
              <option value="美术">美术</option>
              <option value="音乐">音乐</option>
              <option value="体育">体育</option>
              <option value="其他">其他</option>
            </select>
          </div>

          {/* Grade Correction */}
          <div className="form-group">
            <label className="form-label">适用年级</label>
            <select 
              value={previewQuestion.grade} 
              onChange={(e) => setPreviewQuestion({...previewQuestion, grade: e.target.value})}
            >
              <option value="小学一年级">小学一年级</option>
              <option value="小学二年级">小学二年级</option>
              <option value="小学三年级">小学三年级</option>
              <option value="小学四年级">小学四年级</option>
              <option value="小学五年级">小学五年级</option>
              <option value="小学六年级">小学六年级</option>
              <option value="初一">初一</option>
              <option value="初二">初二</option>
              <option value="初三">初三</option>
              <option value="高一">高一</option>
              <option value="高二">高二</option>
              <option value="高三">高三</option>
            </select>
          </div>

          {/* Difficulty Correction */}
          <div className="form-group">
            <label className="form-label">难度设定</label>
            <select 
              value={previewQuestion.difficulty} 
              onChange={(e) => setPreviewQuestion({...previewQuestion, difficulty: e.target.value})}
            >
              <option value="容易">容易</option>
              <option value="中等">中等</option>
              <option value="困难">困难</option>
            </select>
          </div>

          {/* Question Text Correction */}
          <div className="form-group">
            <label className="form-label">识别到的题目文本（可在此修正错题内容）</label>
            <textarea 
              rows={5}
              value={previewQuestion.questionText} 
              onChange={(e) => setPreviewQuestion({...previewQuestion, questionText: e.target.value})}
            />
          </div>
          
          <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 text-xs text-slate-400 mb-2">
            <span className="font-semibold text-slate-300">AI 提取的核心考点：</span>
            {(previewQuestion.knowledgePoints || []).join('、') || '综合考点'}
          </div>

          <div className="flex gap-2 mt-2">
            <button 
              className="btn btn-secondary flex-1" 
              onClick={() => setPreviewQuestion(null)}
            >
              放弃并重拍
            </button>
            <button 
              className="btn flex-1" 
              onClick={() => {
                onQuestionArchived(previewQuestion);
                setPreviewQuestion(null);
                handleClear();
              }}
            >
              <CheckCircle size={16} />
              确认归档并查看解析
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="slide-in flex flex-col gap-4 selectable-text">
      {/* simulated camera viewfinder */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Camera className="text-indigo-400" size={20} />
            <span>智能拍照提取错题</span>
          </div>
          {image && (
            <button className="badge badge-error" onClick={handleClear} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              重拍
            </button>
          )}
        </div>

        {/* Viewfinder */}
        {!image && !isLiveCamera && (
          <div 
            className="camera-container"
            onClick={handleStartCamera}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleStartCamera();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="启动手机后置摄像头拍照"
            style={{ cursor: 'pointer' }}
          >
            <Camera size={36} className="text-slate-500 mb-2" />
            <span className="text-xs font-semibold text-slate-300">点击启动手机后置摄像头拍照</span>
            <span className="text-xs text-slate-500 mt-1">或直接拖拽图片到此处上传</span>
          </div>
        )}

        {isLiveCamera && (
          <div className="camera-container">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              aria-label="摄像头实时预览"
              className="camera-preview"
            />
            <div className="camera-overlay">
              <div className="camera-corner corner-tl"></div>
              <div className="camera-corner corner-tr"></div>
              <div className="camera-corner corner-bl"></div>
              <div className="camera-corner corner-br"></div>
            </div>

            <div className="camera-live-status" aria-live="polite">
              <ScanLine size={13} />
              <span>{cameraStatus || '正在准备自动对焦...'}</span>
            </div>

            <div className="camera-live-controls">
              <button
                type="button"
                className="camera-control-btn"
                onClick={handleSwitchCamera}
                aria-label="切换摄像头"
              >
                <RotateCcw size={14} />
                <span>切换</span>
              </button>
              {supportsTorch && (
                <button
                  type="button"
                  className={`camera-control-btn ${torchOn ? 'active' : ''}`}
                  onClick={handleToggleTorch}
                  aria-label="补光灯"
                >
                  <Zap size={14} />
                  <span>补光</span>
                </button>
              )}
            </div>

            {zoomCapability && zoomCapability.max > zoomCapability.min && (
              <label className="camera-zoom-control" aria-label="摄像头变焦">
                <ZoomIn size={14} />
                <input
                  type="range"
                  min={zoomCapability.min}
                  max={zoomCapability.max}
                  step={zoomCapability.step}
                  value={zoomLevel}
                  onChange={handleZoomChange}
                />
                <span>{zoomLevel.toFixed(1)}x</span>
              </label>
            )}
            
            <button 
              className="btn btn-secondary" 
              onClick={handleCapture}
              aria-label="拍照"
              disabled={!isCameraReady}
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '50%',
                transform: 'translateX(-50%)',
                borderRadius: '50%',
                width: '56px',
                height: '56px',
                padding: '0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fff',
                color: '#000',
                border: '4px solid rgba(255,255,255,0.3)',
                boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
                opacity: isCameraReady ? 1 : 0.55
              }}
            >
              <Camera size={24} />
            </button>
          </div>
        )}

        {image && (
          <div className="camera-container" style={{ borderStyle: 'solid' }}>
            <img src={image} alt="captured problem" className="camera-preview" />
            {questionRegion && (
              <div
                className="question-region-box"
                aria-label="自动检测到的题目区域"
                style={{
                  left: `${questionRegion.x * 100}%`,
                  top: `${questionRegion.y * 100}%`,
                  width: `${questionRegion.width * 100}%`,
                  height: `${questionRegion.height * 100}%`
                }}
              >
                <span>
                  <ScanLine size={12} />
                  题目区域
                </span>
              </div>
            )}
            
            {/* Show Scanning Overlay if processing */}
            {isScanning && (
              <>
                <div className="laser-scanner"></div>
                <div 
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(5, 7, 10, 0.7)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px',
                    textAlign: 'center'
                  }}
                >
                  <RefreshCw size={32} className="animate-spin text-indigo-400 mb-3" />
                  <span className="text-sm font-semibold text-indigo-300">{scanStep}</span>
                </div>
              </>
            )}
          </div>
        )}

        {image && (
          <div className="question-region-status" aria-live="polite">
            <ScanLine size={14} />
            <span>
              {detectionStatus === 'detecting'
                ? '正在自动检测题目区域...'
                : `已自动框选题目区域，置信度 ${Math.round((questionRegion?.confidence || 0) * 100)}%`}
            </span>
          </div>
        )}

        {/* Action controls */}
        <div className="flex gap-2 mt-3">
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            style={{ display: 'none' }} 
          />
          <button 
            className="btn btn-secondary flex-1" 
            onClick={() => fileInputRef.current.click()}
            disabled={isScanning}
          >
            <Upload size={16} />
            本地相册上传
          </button>

          <button 
            className="btn flex-1" 
            onClick={handleProcessQuestion}
            disabled={isScanning || (!image && !textInput)}
          >
            <Sparkles size={16} />
            AI 智能分析
          </button>
        </div>
      </div>

      {/* Preset Simulator Section */}
      {!image && !isScanning && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <FileText className="text-cyan-400" size={18} />
              <span>快捷仿真模拟测试（免配置体验）</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-2">
            未配置大模型 API Key 时，可直接选择预置的试题模板，一键模拟出真实的多模态 OCR 提取和分析效果：
          </p>
          <div className="flex flex-col gap-2">
            {PRESET_QUESTIONS.map(pq => (
              <div 
                key={pq.id}
                onClick={() => loadPreset(pq)}
                className="p-2 rounded-lg border border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 cursor-pointer flex justify-between items-center text-xs text-slate-300 transition-all"
              >
                <span>{pq.title}</span>
                <span className="badge badge-primary">{pq.subject}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subject Selector & Text Description Area */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <FileText className="text-indigo-400" size={18} />
            <span>输入题目辅助文字</span>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">试题归属学科</label>
          <select value={subject} onChange={(e) => setSubject(e.target.value)} disabled={isScanning}>
            <option value="数学">数学</option>
            <option value="语文">语文</option>
            <option value="英语">英语</option>
            <option value="物理">物理</option>
            <option value="化学">化学</option>
            <option value="地理">地理</option>
            <option value="生物">生物</option>
            <option value="历史">历史</option>
            <option value="政治">政治</option>
            <option value="美术">美术</option>
            <option value="音乐">音乐</option>
            <option value="体育">体育</option>
            <option value="其他">其他</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">题目描述/公式文字（支持直接手写输入）</label>
          <textarea 
            rows={3}
            placeholder="如果图片文字较模糊，可在此处输入题目关键词或完整公式描述..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={isScanning}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg border border-red-500/30 bg-red-950/20 text-red-400 text-xs flex gap-2 items-start">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">操作失败</div>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}
    </div>
  );
}

async function detectQuestionRegion(imageUrl) {
  const image = await loadImage(imageUrl);
  const maxSide = 720;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height));
  const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
  const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, width, height);
  return detectQuestionRegionFromImageData(ctx.getImageData(0, 0, width, height));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('题目图片加载失败，无法检测区域。'));
    image.src = src;
  });
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
