"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Star,
  Trophy,
  Key,
  Lock,
  Unlock,
  Settings,
  Plus,
  Minus,
  X as CloseIcon,
  ChevronRight,
  Coins,
  Clock,
  Check,
  AlertCircle,
  Trash2,
  LogOut,
  Gamepad2,
  Sparkles,
  RefreshCw,
  Award,
  ArrowRight,
  PlusCircle,
  CheckCircle2,
  HelpCircle,
  Divide,
  BookOpen,
  Compass,
  Smile,
  ShieldCheck
} from "lucide-react";
import {
  playClickSound,
  playCorrectSound,
  playIncorrectSound,
  playVictorySound,
  playCoinSound
} from "@/lib/audio";
import { MathQuestion, LEVELS, Level, getQuestionsForLevel } from "@/lib/math";

interface UserProfile {
  id: string;
  name: string;
  role: string;
  points: number;
  robux_rate: number;
  robux_amount: number;
}

interface Redemption {
  id: string;
  user_id: string;
  points_spent: number;
  robux_amount: number;
  status: "pending" | "approved" | "delivered";
  created_at: string;
  resolved_at: string | null;
}

interface Attempt {
  id: string;
  user_id: string;
  operation: string;
  question: string;
  correct: number;
  points_gained: number;
  created_at: string;
}

interface OperationStat {
  operation: string;
  total: number;
  correct: number;
  points: number;
  accuracy: number;
}

export default function Home() {
  // --- Estados Gerais de Roteamento ---
  const [mode, setMode] = useState<"student" | "pin" | "parent">("student");
  const [studentView, setStudentView] = useState<"dashboard" | "quiz" | "victory" | "store">("dashboard");
  const [activeSubject, setActiveSubject] = useState<"matematica" | "portugues" | "ciencias">("matematica");

  // --- Estados do Usuário ---
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // --- Estados da Trilha de Níveis ---
  const [completedLevels, setCompletedLevels] = useState<string[]>([]);
  const [selectedLevelForDetail, setSelectedLevelForDetail] = useState<Level | null>(null);

  // --- Estados da Loja de Robux ---
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loadingRedemptions, setLoadingRedemptions] = useState(false);
  const [customRobuxAmount, setCustomRobuxAmount] = useState<number>(10);
  const [submittingRedemption, setSubmittingRedemption] = useState(false);
  const [storeMessage, setStoreMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // --- Estados do Jogo de Matemática ---
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);
  const [isCustomQuiz, setIsCustomQuiz] = useState(false);
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundPoints, setRoundPoints] = useState(0);
  const [isSubmittingAttempt, setIsSubmittingAttempt] = useState(false);

  // --- Estados do PIN dos Pais ---
  const [pinInput, setPinInput] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinValidating, setPinValidating] = useState(false);

  // --- Estados do Painel dos Pais ---
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState<OperationStat[]>([]);
  const [customQuestions, setCustomQuestions] = useState<any[]>([]);
  const [loadingParentData, setLoadingParentData] = useState(false);
  const [parentTab, setParentTab] = useState<"desempenho" | "robux" | "perguntas" | "historico">("desempenho");
  
  // Alteração de taxa
  const [newRate, setNewRate] = useState<string>("");
  const [rateMessage, setRateMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [updatingRate, setUpdatingRate] = useState(false);

  // Criar questão customizada
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newCorrectAnswer, setNewCorrectAnswer] = useState("");
  const [newOptionB, setNewOptionB] = useState("");
  const [newOptionC, setNewOptionC] = useState("");
  const [newOptionD, setNewOptionD] = useState("");
  const [newPointsReward, setNewPointsReward] = useState("15");
  const [questionMessage, setQuestionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  // --- EFEITOS INICIAIS ---
  useEffect(() => {
    fetchUser();
    fetchRedemptions();
    loadCompletedLevels();
  }, []);

  const loadCompletedLevels = () => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("gio_aprende_completed_levels");
      if (saved) {
        try {
          setCompletedLevels(JSON.parse(saved));
        } catch (e) {
          console.error("Erro ao carregar níveis concluídos:", e);
        }
      }
    }
  };

  const markLevelCompleted = (levelId: string) => {
    if (typeof window !== "undefined") {
      const updated = [...completedLevels];
      if (!updated.includes(levelId)) {
        updated.push(levelId);
        setCompletedLevels(updated);
        localStorage.setItem("gio_aprende_completed_levels", JSON.stringify(updated));
      }
    }
  };

  const isLevelUnlocked = (levelId: string) => {
    // Primeiro nível sempre desbloqueado
    if (levelId === "level_1") return true;
    
    // Achar o índice do nível atual
    const currentIdx = LEVELS.findIndex(l => l.id === levelId);
    if (currentIdx === -1) return false;
    
    // Desbloqueia se o nível anterior está na lista de concluídos
    const previousLevel = LEVELS[currentIdx - 1];
    return completedLevels.includes(previousLevel.id);
  };

  const fetchUser = async () => {
    try {
      setLoadingUser(true);
      const res = await fetch("/api/user");
      const data = await res.json();
      if (data && !data.error) {
        setUser(data);
        setNewRate(data.robux_rate.toString());
      }
    } catch (e) {
      console.error("Erro ao buscar usuário:", e);
    } finally {
      setLoadingUser(false);
    }
  };

  const fetchRedemptions = async () => {
    try {
      setLoadingRedemptions(true);
      const res = await fetch("/api/redemptions");
      const data = await res.json();
      if (Array.isArray(data)) {
        setRedemptions(data);
      }
    } catch (e) {
      console.error("Erro ao buscar resgates:", e);
    } finally {
      setLoadingRedemptions(false);
    }
  };

  // --- FUNÇÕES DO JOGO DE MATEMÁTICA ---
  const startQuiz = async (level: Level | "custom") => {
    playClickSound();
    setSelectedLevelForDetail(null);
    setStudentView("quiz");
    setQuestions([]);
    setCurrentQuestionIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setCorrectCount(0);
    setRoundPoints(0);
    
    if (level === "custom") {
      setIsCustomQuiz(true);
      setActiveLevel(null);
      setLoadingQuestions(true);
      try {
        const res = await fetch("/api/questions?level_id=custom");
        const data = await res.json();
        if (Array.isArray(data)) {
          setQuestions(data);
        }
      } catch (e) {
        console.error("Erro ao carregar questões do papai:", e);
      } finally {
        setLoadingQuestions(false);
      }
    } else {
      setIsCustomQuiz(false);
      setActiveLevel(level);
      setLoadingQuestions(true);
      try {
        const res = await fetch(`/api/questions?level_id=${level.id}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setQuestions(data);
        }
      } catch (e) {
        console.error("Erro ao buscar questões:", e);
      } finally {
        setLoadingQuestions(false);
      }
    }
  };

  const handleSelectAnswer = async (answer: string) => {
    if (isAnswered) return;
    
    setIsAnswered(true);
    setSelectedAnswer(answer);
    setIsSubmittingAttempt(true);

    const question = questions[currentQuestionIdx];
    const isCorrect = answer === question.correct_answer;

    if (isCorrect) {
      playCorrectSound();
      setCorrectCount((prev) => prev + 1);
      setRoundPoints((prev) => prev + question.points_reward);
      
      // Efeito de confete explosivo e rápido no acerto
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ["#3B82F6", "#10B981", "#F59E0B", "#EC4899", "#8B5CF6"]
      });
    } else {
      playIncorrectSound();
    }

    try {
      // Registrar no banco
      await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "giovanna",
          operation: question.operation,
          question: question.question,
          correct: isCorrect ? 1 : 0,
          points_gained: isCorrect ? question.points_reward : 0
        })
      });

      // Atualiza os pontos locais da Giovanna temporariamente
      if (isCorrect && user) {
        setUser({
          ...user,
          points: user.points + question.points_reward,
          robux_amount: Math.floor((user.points + question.points_reward) / user.robux_rate)
        });
      }
    } catch (e) {
      console.error("Erro ao registrar tentativa:", e);
    } finally {
      setIsSubmittingAttempt(false);
    }
  };

  const handleNextQuestion = () => {
    playClickSound();
    if (currentQuestionIdx + 1 < questions.length) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      // Fim do Round!
      setStudentView("victory");
      playVictorySound();
      
      // Se acertou mais de 60% (4 de 6) e é um nível regular, marca como concluído!
      const hasPassed = correctCount >= 4;
      if (hasPassed && activeLevel) {
        markLevelCompleted(activeLevel.id);
      }

      // Confete de vitória
      const duration = 3 * 1000;
      const end = Date.now() + duration;

      (function frame() {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#EC4899", "#F59E0B", "#10B981"]
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#3B82F6", "#8B5CF6", "#F59E0B"]
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
      
      // Atualiza perfil no banco de dados para garantir sincronia fina
      fetchUser();
    }
  };

  // --- FUNÇÕES DA LOJA DE ROBUX ---
  const handleRedeemRobux = async () => {
    if (!user) return;
    const requiredPoints = customRobuxAmount * user.robux_rate;
    
    if (user.points < requiredPoints) {
      playIncorrectSound();
      setStoreMessage({
        type: "error",
        text: `Você precisa de ${requiredPoints} pontos para resgatar ${customRobuxAmount} Robux. Continue estudando! 💪`
      });
      return;
    }

    playClickSound();
    setSubmittingRedemption(true);
    setStoreMessage(null);

    try {
      const res = await fetch("/api/redemptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "giovanna",
          points_spent: requiredPoints,
          robux_amount: customRobuxAmount
        })
      });

      const data = await res.json();
      if (data && !data.error) {
        playCoinSound();
        setStoreMessage({
          type: "success",
          text: `Eba! Sua solicitação de resgate de ${customRobuxAmount} Robux foi enviada para aprovação do papai! 💸🎉`
        });
        
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#F59E0B", "#D97706", "#FFF3C4"]
        });

        // Atualizar saldo local e histórico
        fetchUser();
        fetchRedemptions();
      } else {
        setStoreMessage({
          type: "error",
          text: data.error || "Algo deu errado. Tente novamente mais tarde."
        });
      }
    } catch (e) {
      setStoreMessage({
        type: "error",
        text: "Erro de conexão com o servidor."
      });
    } finally {
      setSubmittingRedemption(false);
    }
  };

  // --- CONTROLE DE PIN DOS PAIS ---
  const handlePinKeyPress = (digit: string) => {
    playClickSound();
    setPinError(null);
    if (pinInput.length < 4) {
      setPinInput((prev) => prev + digit);
    }
  };

  const handlePinDelete = () => {
    playClickSound();
    setPinInput((prev) => prev.slice(0, -1));
  };

  const handlePinClear = () => {
    playClickSound();
    setPinInput("");
    setPinError(null);
  };

  useEffect(() => {
    if (pinInput.length === 4) {
      validatePin();
    }
  }, [pinInput]);

  const validatePin = async () => {
    setPinValidating(true);
    try {
      const res = await fetch("/api/user/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput })
      });
      const data = await res.json();

      if (data.success) {
        setMode("parent");
        setPinInput("");
        fetchParentData();
      } else {
        playIncorrectSound();
        setPinError("PIN Incorreto. Tente novamente!");
        setPinInput("");
      }
    } catch (e) {
      setPinError("Erro ao validar PIN. Tente novamente.");
      setPinInput("");
    } finally {
      setPinValidating(false);
    }
  };

  // --- FUNÇÕES DO PAINEL DOS PAIS ---
  const fetchParentData = async () => {
    try {
      setLoadingParentData(true);
      
      const attsRes = await fetch("/api/attempts");
      const attsData = await attsRes.json();
      if (attsData) {
        setAttempts(attsData.attempts || []);
        setStats(attsData.stats || []);
      }

      const qRes = await fetch("/api/questions/manage");
      const qData = await qRes.json();
      if (Array.isArray(qData)) {
        setCustomQuestions(qData);
      }

      fetchRedemptions();
    } catch (e) {
      console.error("Erro ao carregar dados do painel dos pais:", e);
    } finally {
      setLoadingParentData(false);
    }
  };

  const handleUpdateRate = async () => {
    if (!newRate || isNaN(parseInt(newRate, 10))) return;
    playClickSound();
    setUpdatingRate(true);
    setRateMessage(null);

    try {
      const res = await fetch("/api/user/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rate: parseInt(newRate, 10) })
      });
      const data = await res.json();
      if (data.success) {
        setRateMessage({ type: "success", text: "Taxa atualizada com sucesso!" });
        fetchUser();
      } else {
        setRateMessage({ type: "error", text: data.error || "Erro ao atualizar taxa." });
      }
    } catch (e) {
      setRateMessage({ type: "error", text: "Erro ao se conectar." });
    } finally {
      setUpdatingRate(false);
    }
  };

  const handleUpdateRedemptionStatus = async (id: string, nextStatus: "approved" | "delivered") => {
    playClickSound();
    try {
      const res = await fetch("/api/redemptions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ redemption_id: id, status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        fetchRedemptions();
        playCoinSound();
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.7 }
        });
      }
    } catch (e) {
      console.error("Erro ao atualizar status:", e);
    }
  };

  const handleCreateCustomQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText || !newCorrectAnswer || !newOptionB || !newOptionC || !newOptionD) {
      setQuestionMessage({ type: "error", text: "Preencha todos os campos obrigatórios!" });
      return;
    }

    playClickSound();
    setSubmittingQuestion(true);
    setQuestionMessage(null);

    try {
      const res = await fetch("/api/questions/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQuestionText,
          correct_answer: newCorrectAnswer,
          option_a: newCorrectAnswer, 
          option_b: newOptionB,
          option_c: newOptionC,
          option_d: newOptionD,
          points_reward: parseInt(newPointsReward, 10) || 15
        })
      });

      const data = await res.json();
      if (data.success) {
        setQuestionMessage({ type: "success", text: "Questão personalizada cadastrada com sucesso!" });
        setNewQuestionText("");
        setNewCorrectAnswer("");
        setNewOptionB("");
        setNewOptionC("");
        setNewOptionD("");
        setNewPointsReward("15");
        
        fetchParentData();
      } else {
        setQuestionMessage({ type: "error", text: data.error || "Erro ao cadastrar questão." });
      }
    } catch (e) {
      setQuestionMessage({ type: "error", text: "Erro ao cadastrar." });
    } finally {
      setSubmittingQuestion(false);
    }
  };

  const handleDeleteCustomQuestion = async (id: string) => {
    playClickSound();
    if (!confirm("Tem certeza que deseja excluir esta questão?")) return;

    try {
      const res = await fetch(`/api/questions/manage?id=${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        fetchParentData();
      }
    } catch (e) {
      console.error("Erro ao deletar questão:", e);
    }
  };

  const formatOperationName = (op: string) => {
    switch (op) {
      case "soma": return "Soma (+)";
      case "subtracao": return "Subtração (-)";
      case "multiplicacao": return "Multiplicação (×)";
      case "divisao": return "Divisão (÷)";
      case "custom": return "Pegadinhas (🧠)";
      default: return op;
    }
  };

  const getAccuracyColor = (acc: number) => {
    if (acc >= 85) return "bg-emerald-500 text-emerald-950";
    if (acc >= 65) return "bg-amber-400 text-amber-950";
    return "bg-rose-500 text-rose-950";
  };

  const getAccuracyBarColorClass = (acc: number) => {
    if (acc >= 85) return "bg-gradient-to-r from-emerald-400 to-teal-500";
    if (acc >= 65) return "bg-gradient-to-r from-amber-400 to-yellow-500";
    return "bg-gradient-to-r from-rose-400 to-pink-500";
  };

  // --- RENDER COMPONENTE ---
  return (
    <div className="flex-1 w-full min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-pink-200 antialiased flex flex-col relative overflow-x-hidden">
      
      {/* Decorações do Fundo em Blur */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-pink-100 filter blur-[120px] opacity-70 pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-sky-100 filter blur-[120px] opacity-70 pointer-events-none z-0" />

      {/* HEADER GERAL */}
      <header className="sticky top-0 w-full z-40 bg-white/70 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => {
            playClickSound();
            setMode("student");
            setStudentView("dashboard");
          }}
        >
          <div className="bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 p-2 rounded-2xl shadow-md shadow-purple-200 group-hover:scale-105 active:scale-95 transition-all">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">
              GIO APRENDE
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Trilha de Conquistas</p>
          </div>
        </div>

        {/* Botão de Rota: Área dos Pais ou Sair */}
        <div>
          {mode === "student" ? (
            <button
              onClick={() => {
                playClickSound();
                setMode("pin");
                setPinInput("");
                setPinError(null);
              }}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-600 hover:text-slate-900 font-bold text-xs px-4 py-2.5 rounded-full transition-all border border-slate-200 shadow-sm"
            >
              <Key className="w-3.5 h-3.5" />
              Área dos Pais
            </button>
          ) : (
            <button
              onClick={() => {
                playClickSound();
                setMode("student");
                setStudentView("dashboard");
              }}
              className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-600 font-bold text-xs px-4 py-2.5 rounded-full transition-all border border-rose-100 shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair do Painel
            </button>
          )}
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 z-10 flex flex-col justify-center">
        {loadingUser ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-slate-500 font-semibold animate-pulse">Carregando a trilha...</p>
          </div>
        ) : (
          <>
            {/* 1. MODO GIOVANNA (ESTUDANTE) */}
            {mode === "student" && (
              <div className="flex-1 flex flex-col w-full">
                
                {/* 1.1 DASHBOARD COM A TRILHA */}
                {studentView === "dashboard" && (
                  <div className="flex flex-col gap-8 w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
                    
                    {/* Perfil & Score - VERSÃO DESKTOP (hidden md:flex) */}
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl shadow-slate-100/60 hidden md:flex flex-row items-center justify-between gap-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-pink-100 to-transparent rounded-bl-full pointer-events-none" />
                      
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-400 to-rose-400 flex items-center justify-center font-bold text-white text-3xl shadow-lg shadow-pink-100 border-2 border-white">
                          👧
                        </div>
                        <div>
                          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                            Oi, Giovanna! 🌟
                          </h2>
                          <p className="text-slate-500 text-sm font-medium">
                            Resolva os desafios da trilha para ganhar pontos e Robux!
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-nowrap">
                        {/* Pontos */}
                        <div className="bg-gradient-to-tr from-amber-50 to-orange-50 border border-amber-200/60 px-5 py-3.5 rounded-2xl flex items-center gap-3.5 shadow-sm min-w-[160px]">
                          <div className="bg-amber-400 text-amber-950 p-2 rounded-xl shadow-md">
                            <Star className="w-5 h-5 fill-amber-950" />
                          </div>
                          <div>
                            <p className="text-[9px] text-amber-800 font-bold uppercase tracking-wider">Pontos</p>
                            <p className="text-xl font-black text-amber-600">{user?.points || 0}</p>
                          </div>
                        </div>

                        {/* Robux */}
                        <div className="bg-gradient-to-tr from-indigo-50 to-purple-50 border border-indigo-200/60 px-5 py-3.5 rounded-2xl flex items-center gap-3.5 shadow-sm min-w-[160px]">
                          <div className="bg-indigo-500 text-white p-2 rounded-xl shadow-md">
                            <Coins className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[9px] text-indigo-800 font-bold uppercase tracking-wider">Robux</p>
                            <p className="text-xl font-black text-indigo-600">{user?.robux_amount || 0}</p>
                          </div>
                        </div>

                        {/* Loja de Robux */}
                        <button
                          onClick={() => {
                            playClickSound();
                            setStudentView("store");
                            setStoreMessage(null);
                          }}
                          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-95 text-white font-black text-sm px-5 py-3.5 rounded-2xl transition-all shadow-lg shadow-rose-200 flex items-center gap-2 h-full min-h-[58px]"
                        >
                          Loja Robux 💸
                        </button>
                      </div>
                    </div>

                    {/* Perfil & Score - VERSÃO MOBILE SLIM (flex md:hidden) */}
                    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-md flex md:hidden items-center justify-between gap-3 relative overflow-hidden animate-in fade-in duration-200">
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-400 to-rose-400 flex items-center justify-center font-bold text-white text-xl border border-white shadow-sm">
                          👧
                        </div>
                        <div>
                          <h2 className="text-sm font-black text-slate-800 leading-tight">
                            Oi, Gio! ✨
                          </h2>
                          <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wide">3º Ano</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Pontos Badge */}
                        <div className="bg-gradient-to-tr from-amber-50 to-orange-50 border border-amber-200/50 px-2.5 py-1.5 rounded-xl flex items-center gap-1 shadow-sm">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span className="text-xs font-black text-amber-600">{user?.points || 0}</span>
                        </div>

                        {/* Robux Badge */}
                        <div className="bg-gradient-to-tr from-indigo-50 to-purple-50 border border-indigo-200/50 px-2.5 py-1.5 rounded-xl flex items-center gap-1 shadow-sm">
                          <Coins className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="text-xs font-black text-indigo-600">{user?.robux_amount || 0}</span>
                        </div>

                        {/* Loja Button */}
                        <button
                          onClick={() => {
                            playClickSound();
                            setStudentView("store");
                            setStoreMessage(null);
                          }}
                          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-95 text-white font-black text-[10px] px-3.5 py-2 rounded-xl transition-all shadow-md shadow-rose-100 flex items-center gap-1"
                        >
                          Loja 💸
                        </button>
                      </div>
                    </div>

                    {/* SELETOR DE MATÉRIA COMPACTO E ROLÁVEL NO MOBILE */}
                    <div className="flex flex-col gap-2.5">
                      <h3 className="font-extrabold text-slate-500 tracking-wider text-[10px] uppercase">
                        📚 Escolha a Matéria:
                      </h3>
                      
                      <div className="flex gap-3 overflow-x-auto pb-1 flex-nowrap md:overflow-visible md:flex-wrap scrollbar-none w-full">
                        <button
                          onClick={() => { playClickSound(); setActiveSubject("matematica"); }}
                          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-black text-xs shrink-0 transition-all border shadow-sm ${
                            activeSubject === "matematica"
                              ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-600 scale-102"
                              : "bg-white text-slate-500 border-slate-100 hover:bg-slate-50"
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Matemática 📐
                        </button>

                        <button
                          disabled
                          className="flex items-center gap-2 px-5 py-3 rounded-xl font-black text-xs shrink-0 bg-slate-150 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                        >
                          Português ✍️
                          <span className="bg-slate-200 text-slate-500 text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wide">
                            Em Breve
                          </span>
                        </button>

                        <button
                          disabled
                          className="flex items-center gap-2 px-5 py-3 rounded-xl font-black text-xs shrink-0 bg-slate-150 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                        >
                          Ciências 🧪
                          <span className="bg-slate-200 text-slate-500 text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wide">
                            Em Breve
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* A TRILHA (ESTILO MAPA DE FASES WINDING) */}
                    <div className="bg-white rounded-3xl p-6 md:p-10 border border-slate-100 shadow-xl flex flex-col md:flex-row gap-8 items-start justify-between relative overflow-hidden">
                      
                      <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-gradient-to-bl from-indigo-50/30 to-transparent rounded-full pointer-events-none" />

                      {/* Lado Esquerdo: O Mapa da Trilha (Estilo Winding Path) */}
                      <div className="w-full md:w-3/5 flex flex-col items-center py-8 relative">
                        
                        {/* Linha vertical pontilhada de conexão (Caminho da Trilha) */}
                        <div className="absolute top-12 bottom-12 w-1 bg-slate-200/80 border-l-4 border-dashed border-slate-200 z-0" />

                        <div className="flex flex-col gap-12 w-full max-w-sm relative z-10">
                          {LEVELS.map((level, index) => {
                            const isUnlocked = isLevelUnlocked(level.id);
                            const isCompleted = completedLevels.includes(level.id);
                            
                            // Determina o alinhamento da winding path (alternado)
                            let alignment = "self-center";
                            if (index % 3 === 0) alignment = "self-start";
                            else if (index % 3 === 2) alignment = "self-end";

                            // Estilos visuais do botão circular (Node da Trilha)
                            let nodeStyle = "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed scale-95 shadow-sm";
                            let iconOverlay = null;

                            if (isUnlocked) {
                              if (isCompleted) {
                                // Nível concluído com sucesso
                                nodeStyle = "bg-gradient-to-tr from-emerald-400 to-teal-500 text-white border-emerald-300 shadow-lg shadow-emerald-100 hover:scale-105 active:scale-95 transition-all cursor-pointer ring-4 ring-emerald-50";
                                iconOverlay = <Check className="w-4 h-4 fill-emerald-800 text-emerald-800" />;
                              } else {
                                // Nível atual ativo / desbloqueado, mas não concluído ainda
                                nodeStyle = `bg-gradient-to-tr ${level.color} text-white border-white shadow-xl shadow-indigo-100 hover:scale-110 active:scale-95 transition-all cursor-pointer ring-4 ring-purple-100 animate-pulse`;
                                iconOverlay = <Sparkles className="w-4 h-4 fill-white text-white animate-spin" style={{ animationDuration: '6s' }} />;
                              }
                            } else {
                              // Nível bloqueado
                              nodeStyle = "bg-slate-100 text-slate-400 border-slate-200 shadow-sm cursor-not-allowed";
                              iconOverlay = <Lock className="w-3 h-3 text-slate-400" />;
                            }

                            return (
                              <div
                                key={level.id}
                                className={`flex items-center gap-4 ${alignment} relative`}
                              >
                                {/* O botão circular de fase */}
                                <div
                                  onClick={() => {
                                    if (isUnlocked) {
                                      playClickSound();
                                      setSelectedLevelForDetail(level);
                                    } else {
                                      playIncorrectSound();
                                    }
                                  }}
                                  className={`w-16 h-16 rounded-full border-4 flex items-center justify-center text-2xl font-black relative ${nodeStyle}`}
                                >
                                  {level.icon}

                                  {/* Badge de status overlay (Mini check, estrela ou cadeado) */}
                                  {iconOverlay && (
                                    <div className="absolute -bottom-1 -right-1 bg-white border border-slate-200 rounded-full p-1 shadow-sm flex items-center justify-center">
                                      {iconOverlay}
                                    </div>
                                  )}
                                </div>

                                {/* Label flutuante simples com o número do Nível */}
                                <div 
                                  className={`bg-white border border-slate-100 shadow-sm py-1.5 px-3 rounded-full text-[10px] font-black tracking-wide uppercase ${
                                    isUnlocked 
                                      ? isCompleted 
                                        ? "text-emerald-600 bg-emerald-50 border-emerald-100/50" 
                                        : "text-indigo-600 bg-indigo-50 border-indigo-100/50" 
                                      : "text-slate-400"
                                  }`}
                                >
                                  Fase {index + 1}
                                </div>
                              </div>
                            );
                          })}

                          {/* FASE EXTRA / DESAFIO DO PAPAI (Shiny Chest Node no final da trilha) */}
                          <div className="self-center flex flex-col items-center gap-2 mt-4">
                            <div 
                              onClick={() => {
                                playClickSound();
                                startQuiz("custom");
                              }}
                              className="w-18 h-18 rounded-3xl bg-gradient-to-tr from-amber-400 via-orange-400 to-yellow-300 border-4 border-white shadow-xl shadow-amber-200 hover:scale-110 active:scale-95 transition-all cursor-pointer ring-4 ring-amber-100 flex items-center justify-center text-3xl animate-bounce"
                            >
                              🎁
                            </div>
                            <div className="bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-black py-1 px-3.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                              <Sparkles className="w-3 h-3 fill-amber-700" />
                              Desafios do Papai!
                            </div>
                          </div>

                        </div>
                      </div>

                      {/* Lado Direito: Caixa de Informações / Painel de Detalhe da Fase - VERSÃO DESKTOP (hidden md:flex) */}
                      <div className="hidden md:flex flex-col gap-6 md:sticky md:top-24 w-full md:w-2/5 bg-slate-50 border border-slate-100 rounded-3xl p-6">
                        {selectedLevelForDetail ? (
                          <div className="flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
                            
                            <div className="flex items-start gap-4">
                              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${selectedLevelForDetail.color} text-white text-2xl flex items-center justify-center shadow-md`}>
                                {selectedLevelForDetail.icon}
                              </div>
                              <div>
                                <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-widest bg-indigo-50 border border-indigo-100/50 px-2.5 py-0.5 rounded-full">
                                  Desafio Ativo
                                </span>
                                <h4 className="font-black text-xl text-slate-800 tracking-tight mt-1">
                                  {selectedLevelForDetail.title}
                                </h4>
                              </div>
                            </div>

                            <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                              {selectedLevelForDetail.description}
                            </p>

                            <div className="bg-white border border-slate-150 rounded-2xl p-4 flex justify-between items-center shadow-sm">
                              <div>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Recompensa</p>
                                <p className="text-sm font-black text-slate-700 mt-0.5 flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                  {selectedLevelForDetail.points_reward} Pontos por questão
                                </p>
                              </div>
                              
                              <div className="text-right">
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Progresso</p>
                                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full mt-0.5 inline-block uppercase tracking-wider ${
                                  completedLevels.includes(selectedLevelForDetail.id)
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-200 text-slate-500"
                                }`}>
                                  {completedLevels.includes(selectedLevelForDetail.id) ? "Concluído" : "Pendente"}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() => startQuiz(selectedLevelForDetail)}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:scale-95 text-white font-black text-sm p-4 w-full rounded-2xl transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2 group"
                              >
                                Começar Desafio! 🎮
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              </button>
                              
                              <button
                                onClick={() => { playClickSound(); setSelectedLevelForDetail(null); }}
                                className="text-slate-400 hover:text-slate-600 text-xs font-bold text-center py-2"
                              >
                                Fechar detalhe
                              </button>
                            </div>

                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center py-12 gap-4">
                            <Compass className="w-12 h-12 text-slate-350 animate-pulse" />
                            <div>
                              <h4 className="font-extrabold text-slate-700 text-sm">Pronta para Explorar?</h4>
                              <p className="text-slate-400 text-[11px] font-semibold mt-1 max-w-[200px]">
                                Clique em uma fase desbloqueada no mapa da trilha para ver os detalhes e começar o desafio!
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* BOTTOM SHEET DESLIZANTE PARA MOBILE (Slide-Up) */}
                      {selectedLevelForDetail && (
                        <div className="fixed inset-0 z-50 md:hidden flex items-end justify-center">
                          {/* Overlay escuro de fundo com desfoque */}
                          <div 
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-350 animate-in fade-in"
                            onClick={() => { playClickSound(); setSelectedLevelForDetail(null); }}
                          />
                          
                          {/* Painel do Bottom Sheet */}
                          <div className="relative w-full bg-white rounded-t-[32px] p-6 border-t border-slate-100 shadow-2xl z-10 flex flex-col gap-5 animate-in slide-in-from-bottom duration-300 max-h-[85vh] overflow-y-auto">
                            {/* Barra indicativa superior de arrastar */}
                            <div 
                              className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-1 cursor-pointer" 
                              onClick={() => { playClickSound(); setSelectedLevelForDetail(null); }}
                            />
                            
                            <div className="flex justify-between items-start gap-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${selectedLevelForDetail.color} text-white text-xl flex items-center justify-center shadow-md`}>
                                  {selectedLevelForDetail.icon}
                                </div>
                                <div>
                                  <span className="text-[9px] text-indigo-650 font-black uppercase tracking-widest bg-indigo-50 border border-indigo-100/50 px-2.5 py-0.5 rounded-full">
                                    Fase {LEVELS.findIndex(l => l.id === selectedLevelForDetail.id) + 1}
                                  </span>
                                  <h4 className="font-black text-lg text-slate-800 tracking-tight mt-1.5">
                                    {selectedLevelForDetail.title}
                                  </h4>
                                </div>
                              </div>
                              <button 
                                onClick={() => { playClickSound(); setSelectedLevelForDetail(null); }}
                                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full transition-all shrink-0"
                              >
                                <CloseIcon className="w-4 h-4" />
                              </button>
                            </div>

                            <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                              {selectedLevelForDetail.description}
                            </p>

                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex justify-between items-center shadow-sm">
                              <div>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Recompensa</p>
                                <p className="text-xs font-black text-slate-700 mt-0.5 flex items-center gap-1">
                                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                  {selectedLevelForDetail.points_reward} Pontos por questão
                                </p>
                              </div>
                              
                              <div className="text-right">
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Progresso</p>
                                <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full mt-0.5 inline-block uppercase tracking-wider ${
                                  completedLevels.includes(selectedLevelForDetail.id)
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-200 text-slate-500"
                                }`}>
                                  {completedLevels.includes(selectedLevelForDetail.id) ? "Concluído" : "Pendente"}
                                </span>
                              </div>
                            </div>

                            <button
                              onClick={() => startQuiz(selectedLevelForDetail)}
                              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:scale-95 text-white font-black text-sm p-4 w-full rounded-2xl transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                            >
                              Começar Desafio! 🎮
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* 1.2 TELA DE QUIZ MATEMÁTICO - ULTRA COMPACTA NO MOBILE */}
                {studentView === "quiz" && (
                  <div className="w-full max-w-2xl mx-auto flex flex-col gap-3 md:gap-6 animate-in zoom-in-95 duration-200 py-1 md:py-4">
                    
                    {/* Cabeçalho do Quiz */}
                    <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-2.5 md:px-6 md:py-4 border border-slate-100 shadow-md shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xl md:text-2xl">
                          {isCustomQuiz ? "🎁" : activeLevel?.icon}
                        </span>
                        <h3 className="font-extrabold text-slate-700 text-xs md:text-base">
                          {isCustomQuiz ? "Desafios do Papai!" : activeLevel?.title}
                        </h3>
                      </div>
                      
                      <button
                        onClick={() => {
                          playClickSound();
                          if (confirm("Quer mesmo desistir desta rodada?")) {
                            setStudentView("dashboard");
                          }
                        }}
                        className="text-slate-400 hover:text-rose-500 font-black text-[10px] md:text-xs px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                      >
                        Desistir
                      </button>
                    </div>

                    {loadingQuestions ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-4 bg-white rounded-3xl border border-slate-100 shadow-lg shrink-0">
                        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                        <p className="text-slate-500 font-semibold animate-pulse text-xs md:text-sm">Gerando cartinhas matemáticas...</p>
                      </div>
                    ) : questions.length === 0 ? (
                      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg flex flex-col items-center justify-center text-center gap-4 shrink-0">
                        <AlertCircle className="w-12 h-12 text-amber-500 animate-bounce" />
                        <div>
                          <h4 className="font-black text-lg text-slate-800">Ué, não há desafios cadastrados!</h4>
                          <p className="text-slate-500 text-xs md:text-sm mt-1 max-w-sm mx-auto">
                            Peça para o papai Leonardo cadastrar algumas perguntas especiais no painel dele! 😉
                          </p>
                        </div>
                        <button
                          onClick={() => { playClickSound(); setStudentView("dashboard"); }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs md:text-sm px-5 py-2.5 rounded-full transition-colors mt-2"
                        >
                          Voltar ao menu
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Barra de Progresso */}
                        <div className="w-full flex flex-col gap-1.5 shrink-0">
                          <div className="flex justify-between text-[10px] md:text-xs font-bold text-slate-500 px-1">
                            <span>Questão {currentQuestionIdx + 1} de {questions.length}</span>
                            <span>Acertos: {correctCount}</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-200/60 rounded-full overflow-hidden p-0.5 border border-slate-100">
                            <div 
                              className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full transition-all duration-300"
                              style={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
                            />
                          </div>
                        </div>

                        {/* Cartão de Pergunta - Altura adaptável */}
                        <div className="bg-white rounded-3xl p-5 md:p-10 border border-slate-100 shadow-xl relative overflow-hidden flex flex-col items-center text-center gap-4 md:gap-8 flex-1 md:flex-initial">
                          
                          {/* Badge de Recompensa */}
                          <span className="absolute top-3.5 right-3.5 bg-amber-50 border border-amber-200/55 text-amber-700 font-extrabold text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                            <Star className="w-2.5 h-2.5 fill-amber-700" />
                            {questions[currentQuestionIdx].points_reward} Pts
                          </span>

                          <div className="flex flex-col items-center gap-1 mt-2 shrink-0">
                            <p className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest">Enigma Matemático</p>
                            <h2 className="text-lg md:text-2xl font-black text-slate-800 tracking-tight leading-normal max-w-lg mt-1.5">
                              {questions[currentQuestionIdx].question}
                            </h2>
                          </div>

                          {/* Lista de Opções - Compactada no mobile */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-4 w-full mt-2">
                            {[
                              { label: "A", text: questions[currentQuestionIdx].option_a },
                              { label: "B", text: questions[currentQuestionIdx].option_b },
                              { label: "C", text: questions[currentQuestionIdx].option_c },
                              { label: "D", text: questions[currentQuestionIdx].option_d }
                            ].map((opt, i) => {
                              const isCorrectOption = opt.text === questions[currentQuestionIdx].correct_answer;
                              const isThisSelected = selectedAnswer === opt.text;
                              
                              let buttonStyle = "bg-slate-50 border-2 border-slate-100 hover:border-purple-200 text-slate-700 hover:bg-purple-50/20";
                              
                              if (isAnswered) {
                                if (isCorrectOption) {
                                  buttonStyle = "bg-emerald-500 border-2 border-emerald-500 text-white shadow-lg shadow-emerald-100 scale-95 transition-all";
                                } else if (isThisSelected) {
                                  buttonStyle = "bg-rose-500 border-2 border-rose-500 text-white shadow-lg shadow-rose-100 scale-95 transition-all";
                                } else {
                                  buttonStyle = "bg-slate-50/30 border-2 border-slate-50 text-slate-400 cursor-not-allowed opacity-50";
                                }
                              }

                              return (
                                <button
                                  key={i}
                                  disabled={isAnswered || isSubmittingAttempt}
                                  onClick={() => handleSelectAnswer(opt.text)}
                                  className={`w-full text-left p-3.5 md:p-5 rounded-2xl font-extrabold text-sm md:text-lg flex items-center justify-between hover:translate-y-[-2px] active:scale-95 transition-all shadow-sm ${buttonStyle}`}
                                >
                                  <span className="flex items-center gap-2.5">
                                    <span className={`w-7 h-7 md:w-8 md:h-8 rounded-xl flex items-center justify-center text-xs font-black shadow-sm shrink-0 ${
                                      isAnswered 
                                        ? isCorrectOption 
                                          ? "bg-white/20 text-white" 
                                          : isThisSelected 
                                            ? "bg-white/20 text-white" 
                                            : "bg-slate-200 text-slate-400"
                                        : "bg-white border border-slate-200 text-purple-600"
                                    }`}>
                                      {opt.label}
                                    </span>
                                    {opt.text}
                                  </span>
                                  {isAnswered && isCorrectOption && <Check className="w-4 h-4 text-white shrink-0" />}
                                </button>
                              );
                            })}
                          </div>

                          {/* Feedback pós resposta - Muito mais compacto */}
                          {isAnswered && (
                            <div className="w-full flex flex-col items-center gap-3 border-t border-slate-100 pt-4 mt-1 animate-in fade-in slide-in-from-top-4 duration-300 shrink-0">
                              {selectedAnswer === questions[currentQuestionIdx].correct_answer ? (
                                <div className="text-emerald-600 font-extrabold flex items-center gap-2 text-[11px] md:text-sm bg-emerald-50 border border-emerald-100 px-4 py-1.5 rounded-full">
                                  <span>🎉</span> Resposta correta! Muito bem, Giovanna!
                                </div>
                              ) : (
                                <div className="text-rose-600 font-extrabold flex flex-col items-center gap-1 bg-rose-50 border border-rose-100 px-4 py-2.5 rounded-2xl w-full">
                                  <div className="flex items-center gap-2 text-xs md:text-sm">
                                    <span>💡</span> Que pena! Continue tentando!
                                  </div>
                                  <p className="text-slate-500 font-bold text-[10px] md:text-xs mt-0.5">
                                    A resposta correta era: <strong className="text-slate-800 font-black">{questions[currentQuestionIdx].correct_answer}</strong>
                                  </p>
                                </div>
                              )}

                              <button
                                onClick={handleNextQuestion}
                                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:scale-95 text-white font-black text-xs md:text-sm px-6 md:px-8 py-2.5 md:py-3.5 rounded-full transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2 group mt-1"
                              >
                                {currentQuestionIdx + 1 === questions.length ? "Ver Meu Prêmio" : "Avançar Próxima"}
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* 1.3 TELA DE VITÓRIA (FIM DO ROUND) */}
                {studentView === "victory" && (
                  <div className="w-full max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-100 shadow-2xl text-center flex flex-col items-center gap-6 animate-in zoom-in-95 duration-200 relative overflow-hidden">
                    
                    <div className="absolute top-0 w-full h-1.5 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />

                    <div className="bg-gradient-to-tr from-amber-400 to-yellow-300 text-white p-5 rounded-3xl shadow-lg shadow-amber-200 mt-4 relative">
                      <Trophy className="w-14 h-14" />
                      <div className="absolute top-0 right-0 w-3 h-3 rounded-full bg-pink-400 animate-ping" />
                    </div>

                    <div>
                      <h2 className="text-3xl font-black text-slate-800 tracking-tight">Desafio Concluído!</h2>
                      <p className="text-slate-500 font-semibold text-xs mt-1 uppercase tracking-wider">Parabéns, campeã!</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 w-full grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Acertos</p>
                        <p className="text-xl font-black text-slate-800 mt-0.5">{correctCount} / {questions.length}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pontos Ganhos</p>
                        <p className="text-xl font-black text-amber-500 mt-0.5">+{roundPoints} Pts</p>
                      </div>
                    </div>

                    {/* Mostrar mensagem se desbloqueou um novo nível! */}
                    {correctCount >= 4 && activeLevel ? (
                      <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 font-extrabold text-xs py-3 px-5 rounded-2xl w-full flex items-center justify-center gap-2">
                        <Smile className="w-5 h-5 fill-emerald-100" />
                        Nova fase desbloqueada no mapa! 🔓🚀
                      </div>
                    ) : (
                      <p className="text-slate-500 text-xs font-medium px-4 leading-relaxed">
                        Seus pontos foram adicionados ao seu baú do tesouro. Você está cada vez mais perto de resgatar mais Robux!
                      </p>
                    )}

                    <button
                      onClick={() => {
                        playClickSound();
                        setStudentView("dashboard");
                      }}
                      className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-95 text-white font-black text-sm px-8 py-3.5 w-full rounded-2xl transition-all shadow-lg shadow-rose-200 mt-2"
                    >
                      Voltar ao Mapa da Trilha 🗺️
                    </button>
                  </div>
                )}

                {/* 1.4 LOJA DE ROBUX DA GIOVANNA */}
                {studentView === "store" && (
                  <div className="w-full flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-200">
                    
                    {/* Header Loja */}
                    <div className="flex items-center justify-between bg-white rounded-2xl px-6 py-4 border border-slate-100 shadow-md">
                      <div className="flex items-center gap-2">
                        <Coins className="w-5 h-5 text-indigo-500" />
                        <h3 className="font-extrabold text-slate-800">Loja de Robux da Giovanna 💸</h3>
                      </div>
                      <button
                        onClick={() => {
                          playClickSound();
                          setStudentView("dashboard");
                        }}
                        className="text-slate-400 hover:text-slate-700 font-bold text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-all"
                      >
                        Voltar ao Menu
                      </button>
                    </div>

                    {/* Resgate e Saldo */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Caixa de Resgate */}
                      <div className="bg-white rounded-3xl p-4 md:p-6 border border-slate-100 shadow-xl flex flex-col gap-4 md:gap-6 md:col-span-2 relative overflow-hidden">
                        
                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-50 to-transparent rounded-bl-full pointer-events-none" />

                        <div>
                          <h4 className="font-extrabold text-lg text-slate-800">Pedir Robux para o Papai</h4>
                          <p className="text-slate-500 text-xs mt-0.5">Troque os pontos que você ganhou estudando!</p>
                        </div>

                        {/* Baldes de Robux predefinidos */}
                        <div className="grid grid-cols-3 gap-2 md:gap-4">
                          {[5, 10, 20].map((amount) => {
                            const ptsCost = amount * (user?.robux_rate || 100);
                            const canAfford = (user?.points || 0) >= ptsCost;

                            return (
                              <button
                                key={amount}
                                onClick={() => {
                                  playClickSound();
                                  setCustomRobuxAmount(amount);
                                }}
                                className={`p-2.5 md:p-4 rounded-xl md:rounded-2xl border-2 flex flex-col items-center gap-1.5 md:gap-2 transition-all ${
                                  customRobuxAmount === amount
                                    ? "bg-indigo-50 border-indigo-500 text-indigo-950 scale-102"
                                    : "bg-slate-50/50 border-slate-100 hover:border-indigo-200 text-slate-700"
                                }`}
                              >
                                <span className="text-lg md:text-2xl font-black">{amount} 💸</span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  canAfford ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-400"
                                }`}>
                                  {ptsCost} pts
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Seletor Customizado */}
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-slate-500">Quer resgatar outra quantia?</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="number"
                              min="1"
                              max="1000"
                              value={customRobuxAmount}
                              onChange={(e) => setCustomRobuxAmount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                              className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl font-black text-lg w-28 text-center focus:outline-none focus:border-indigo-400 text-indigo-700"
                            />
                            <div className="text-xs font-semibold text-slate-400 leading-normal">
                              Custo de resgate: <strong className="text-indigo-600 font-extrabold text-sm">{customRobuxAmount * (user?.robux_rate || 100)}</strong> pontos.
                              <br />
                              Seu saldo atual: <strong className="text-slate-700 font-extrabold">{user?.points || 0}</strong> pontos.
                            </div>
                          </div>
                        </div>

                        {/* Botão de Enviar */}
                        <button
                          onClick={handleRedeemRobux}
                          disabled={submittingRedemption || !user}
                          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:scale-95 text-white font-black text-xs md:text-sm p-3.5 md:p-4 w-full rounded-xl md:rounded-2xl transition-all shadow-lg shadow-indigo-100 mt-2 flex items-center justify-center gap-2"
                        >
                          {submittingRedemption ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Processando pedido...
                            </>
                          ) : (
                            <>
                              Enviar pedido de Robux para o Papai! 🚀
                            </>
                          )}
                        </button>

                        {/* Mensagem da Loja */}
                        {storeMessage && (
                          <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-3 border animate-in fade-in duration-200 ${
                            storeMessage.type === "success" 
                              ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                              : "bg-rose-50 border-rose-100 text-rose-800"
                          }`}>
                            {storeMessage.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                            <div>{storeMessage.text}</div>
                          </div>
                        )}

                      </div>

                      {/* Box Regrinhas */}
                      <div className="bg-gradient-to-br from-indigo-950 to-slate-900 rounded-3xl p-4 md:p-6 text-white shadow-xl flex flex-col gap-4 md:gap-6 justify-between">
                        <div className="flex flex-col gap-4">
                          <div className="bg-white/10 w-10 h-10 rounded-xl flex items-center justify-center">
                            <Award className="w-5 h-5 text-amber-300" />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-base">Como funciona?</h4>
                            <p className="text-white/70 text-xs mt-1 leading-relaxed">
                              A cada nível resolvido com sucesso, você ganha muitos pontos! 
                              O papai Leonardo configurou uma taxa de câmbio especial para você trocar.
                            </p>
                          </div>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                          <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Taxa de câmbio ativa</p>
                          <p className="text-lg font-black text-amber-300 mt-0.5">
                            {user?.robux_rate} Pts = 1 💸 Robux
                          </p>
                        </div>

                        <p className="text-[10px] text-white/40 leading-relaxed">
                          Assim que você pede, o papai recebe uma notificação na tela dele para aprovar e colocar na sua conta Roblox!
                        </p>
                      </div>

                    </div>

                    {/* Histórico de Pedidos de Resgate */}
                    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex flex-col gap-4">
                      <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        Histórico de Pedidos de Robux
                      </h4>

                      {loadingRedemptions ? (
                        <div className="text-center py-6 text-slate-400 text-xs font-semibold animate-pulse">Carregando pedidos passados...</div>
                      ) : redemptions.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-xs font-semibold border-2 border-dashed border-slate-100 rounded-2xl">
                          Você ainda não fez nenhum resgate! Resolva os níveis e troque aqui! 😉
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
                          {redemptions.map((red) => (
                            <div
                              key={red.id}
                              className="bg-slate-50/50 border border-slate-100/80 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-4">
                                <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 w-10 h-10 rounded-xl flex items-center justify-center font-black">
                                  💸
                                </div>
                                <div>
                                  <h5 className="font-black text-sm text-slate-700">{red.robux_amount} Robux</h5>
                                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                    {new Date(red.created_at).toLocaleDateString("pt-BR")} - Gasto {red.points_spent} pontos
                                  </p>
                                </div>
                              </div>

                              <div>
                                {red.status === "pending" && (
                                  <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-100 text-amber-700 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
                                    Pendente ⏳
                                  </span>
                                )}
                                {red.status === "approved" && (
                                  <span className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                                    Aprovado ✅
                                  </span>
                                )}
                                {red.status === "delivered" && (
                                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                                    Entregue 🎉
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* 2. TELA DE PIN DOS PAIS */}
            {mode === "pin" && (
              <div className="w-full max-w-sm mx-auto bg-white rounded-3xl p-8 border border-slate-100 shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in-95 duration-200">
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-full relative">
                  <Lock className="w-8 h-8 text-indigo-500" />
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-rose-500" />
                </div>

                <div className="text-center">
                  <h3 className="font-black text-xl text-slate-800 tracking-tight">Área Restrita</h3>
                  <p className="text-slate-400 text-xs mt-1 font-semibold">Insira o PIN de 4 dígitos para continuar</p>
                </div>

                {/* Display do PIN */}
                <div className="flex items-center justify-center gap-4 py-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`w-4 h-4 rounded-full border-2 transition-all ${
                        pinInput.length > idx
                          ? "bg-indigo-500 border-indigo-500 scale-110"
                          : "border-slate-300 bg-white"
                      }`}
                    />
                  ))}
                </div>

                {pinError && (
                  <p className="text-rose-500 text-xs font-extrabold animate-bounce">{pinError}</p>
                )}

                {/* Teclado customizado */}
                <div className="grid grid-cols-3 gap-3.5 w-full mt-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                    <button
                      key={digit}
                      onClick={() => handlePinKeyPress(digit)}
                      className="bg-slate-50 hover:bg-slate-100 active:scale-90 font-black text-lg p-3.5 rounded-xl border border-slate-200/50 shadow-sm text-slate-700 transition-all flex items-center justify-center"
                    >
                      {digit}
                    </button>
                  ))}
                  
                  <button
                    onClick={handlePinClear}
                    className="font-bold text-xs p-3.5 text-slate-400 hover:text-slate-600 rounded-xl transition-all flex items-center justify-center"
                  >
                    Limpar
                  </button>

                  <button
                    onClick={() => handlePinKeyPress("0")}
                    className="bg-slate-50 hover:bg-slate-100 active:scale-90 font-black text-lg p-3.5 rounded-xl border border-slate-200/50 shadow-sm text-slate-700 transition-all flex items-center justify-center"
                  >
                    0
                  </button>

                  <button
                    onClick={handlePinDelete}
                    className="font-bold text-xs p-3.5 text-rose-400 hover:text-rose-600 rounded-xl transition-all flex items-center justify-center"
                  >
                    Apagar
                  </button>
                </div>

                <button
                  onClick={() => {
                    playClickSound();
                    setMode("student");
                  }}
                  className="text-slate-400 hover:text-slate-600 font-bold text-xs mt-2"
                >
                  Voltar ao parquinho
                </button>
              </div>
            )}

            {/* 3. PAINEL DE CONTROLE DOS PAIS */}
            {mode === "parent" && (
              <div className="w-full flex flex-col gap-8 animate-in fade-in duration-300">
                
                {/* Cabeçalho do Painel */}
                <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-800/20 via-transparent to-transparent pointer-events-none" />

                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-505 to-purple-505 flex items-center justify-center shadow-lg border border-white/10">
                      👔
                    </div>
                    <div>
                      <h2 className="text-2xl font-black tracking-tight">Painel do Papai Leonardo</h2>
                      <p className="text-white/60 text-xs mt-0.5 font-medium">Acompanhe e gerencie as conquistas da Giovanna</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        playClickSound();
                        setMode("student");
                        setStudentView("dashboard");
                      }}
                      className="bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/10 font-black text-xs px-5 py-3 rounded-2xl transition-all shadow-sm flex items-center gap-2"
                    >
                      <Gamepad2 className="w-4 h-4" />
                      Área de Jogos
                    </button>
                  </div>
                </div>

                {/* Abas de Navegação Responsivas no Mobile */}
                <div className="flex lg:hidden overflow-x-auto gap-2 flex-nowrap border-b border-slate-100 pb-3 mb-2 scrollbar-none shrink-0">
                  <button
                    onClick={() => { playClickSound(); setParentTab("desempenho"); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-xs transition-all shrink-0 ${
                      parentTab === "desempenho"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 scale-95"
                        : "bg-slate-50 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    📊 Desempenho
                  </button>
                  <button
                    onClick={() => { playClickSound(); setParentTab("robux"); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-xs transition-all shrink-0 ${
                      parentTab === "robux"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 scale-95"
                        : "bg-slate-50 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    💸 Robux
                  </button>
                  <button
                    onClick={() => { playClickSound(); setParentTab("perguntas"); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-xs transition-all shrink-0 ${
                      parentTab === "perguntas"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 scale-95"
                        : "bg-slate-50 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    ✨ Perguntas
                  </button>
                  <button
                    onClick={() => { playClickSound(); setParentTab("historico"); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-xs transition-all shrink-0 ${
                      parentTab === "historico"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 scale-95"
                        : "bg-slate-50 text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    📝 Histórico
                  </button>
                </div>

                {/* Dashboard grid 3 colunas */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Coluna Esquerda: Estatísticas e Robux */}
                  <div className={`${parentTab === 'desempenho' || parentTab === 'robux' ? 'flex' : 'hidden lg:flex'} lg:col-span-2 flex-col gap-8`}>
                    
                    {/* Indicadores Principais */}
                    <div className={`${parentTab === 'desempenho' ? 'grid' : 'hidden lg:grid'} grid-cols-3 gap-4`}>
                      {/* Saldo Pontos */}
                      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Saldo da Giovanna</p>
                        <p className="text-2xl font-black text-amber-500 mt-1">{user?.points || 0} <span className="text-xs font-bold text-slate-400">pts</span></p>
                      </div>

                      {/* Questões resolvidas */}
                      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Respondido</p>
                        <p className="text-2xl font-black text-indigo-600 mt-1">
                          {attempts.length} <span className="text-xs font-bold text-slate-400">questões</span>
                        </p>
                      </div>

                      {/* Taxa de Acertos */}
                      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Precisão Geral</p>
                        <p className="text-2xl font-black text-emerald-600 mt-1">
                          {attempts.length > 0 
                            ? `${Math.round((attempts.filter(a => a.correct === 1).length / attempts.length) * 100)}%` 
                            : "0%"}
                        </p>
                      </div>
                    </div>

                    {/* Gráfico de Barras por Operação (Puro CSS) */}
                    <div className={`${parentTab === 'desempenho' ? 'flex' : 'hidden lg:flex'} bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex-col gap-6`}>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">Precisão por Tipo de Operação</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Analise em quais matérias ela está se saindo melhor</p>
                      </div>

                      {stats.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-xs font-bold border-2 border-dashed border-slate-100 rounded-2xl">
                          Nenhum dado registrado de rodadas anteriores para gerar o gráfico!
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4">
                          {stats.map((stat) => (
                            <div key={stat.operation} className="flex flex-col gap-2">
                              <div className="flex justify-between text-xs font-bold text-slate-600">
                                <span className="font-extrabold">{formatOperationName(stat.operation)}</span>
                                <span className="flex items-center gap-2">
                                  <span>{stat.correct}/{stat.total} acertos</span>
                                  <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${getAccuracyColor(stat.accuracy)}`}>
                                    {stat.accuracy}%
                                  </span>
                                </span>
                              </div>
                              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/50">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${getAccuracyBarColorClass(stat.accuracy)}`}
                                  style={{ width: `${stat.accuracy}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Gerenciador de Resgates de Robux */}
                    <div className={`${parentTab === 'robux' ? 'flex' : 'hidden lg:flex'} bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex-col gap-4`}>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">Solicitações de Robux da Giovanna</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Aprove e marque como entregue na conta Roblox dela</p>
                      </div>

                      {redemptions.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-xs font-semibold border border-slate-100 rounded-2xl bg-slate-50/20">
                          Nenhuma solicitação de Robux registrada ainda.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 max-h-96 overflow-y-auto">
                          {redemptions.map((red) => (
                            <div
                              key={red.id}
                              className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3">
                                <div className="bg-indigo-100 border border-indigo-200 text-indigo-700 w-11 h-11 rounded-xl flex items-center justify-center font-black text-lg">
                                  💸
                                </div>
                                <div>
                                  <h5 className="font-black text-sm text-slate-700">{red.robux_amount} Robux</h5>
                                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                    Custo: {red.points_spent} pts - Solicitado em: {new Date(red.created_at).toLocaleDateString("pt-BR")}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 self-end sm:self-center">
                                {red.status === "pending" && (
                                  <>
                                    <button
                                      onClick={() => handleUpdateRedemptionStatus(red.id, "approved")}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-colors shadow-sm"
                                    >
                                      Aprovar resgate
                                    </button>
                                  </>
                                )}
                                {red.status === "approved" && (
                                  <>
                                    <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider mr-2">
                                      Aprovado ✅
                                    </span>
                                    <button
                                      onClick={() => handleUpdateRedemptionStatus(red.id, "delivered")}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-colors shadow-sm"
                                    >
                                      Marcar como Entregue
                                    </button>
                                  </>
                                )}
                                {red.status === "delivered" && (
                                  <div className="text-right">
                                    <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider">
                                      Entregue 🎉
                                    </span>
                                    {red.resolved_at && (
                                      <p className="text-[9px] text-slate-400 mt-1 font-semibold">
                                        Entregue: {new Date(red.resolved_at).toLocaleDateString("pt-BR")}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Coluna Direita: Taxas e Criação de Pergunta */}
                  <div className={`${parentTab === 'robux' || parentTab === 'perguntas' ? 'flex' : 'hidden lg:flex'} flex-col gap-8`}>
                    
                    {/* Configuração da Taxa de Conversão */}
                    <div className={`${parentTab === 'robux' ? 'flex' : 'hidden lg:flex'} bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex-col gap-4`}>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">Taxa de Conversão de Robux</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Determine quantos pontos equivalem a 1 Robux</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          value={newRate}
                          onChange={(e) => setNewRate(e.target.value)}
                          className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl font-bold w-24 text-center text-sm text-slate-700 focus:outline-none focus:border-indigo-400"
                        />
                        <div className="text-xs text-slate-500 font-bold">
                          Pontos = 1 Robux
                        </div>
                      </div>

                      <button
                        onClick={handleUpdateRate}
                        disabled={updatingRate}
                        className="bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-extrabold text-xs py-3 w-full rounded-xl transition-all shadow-sm"
                      >
                        {updatingRate ? "Atualizando..." : "Salvar Configuração"}
                      </button>

                      {rateMessage && (
                        <div className={`p-3 rounded-lg text-xs font-bold border ${
                          rateMessage.type === "success" 
                            ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                            : "bg-rose-50 border-rose-100 text-rose-800"
                        }`}>
                          {rateMessage.text}
                        </div>
                      )}
                    </div>

                    {/* Criador de Questões Customizadas */}
                    <div className={`${parentTab === 'perguntas' ? 'flex' : 'hidden lg:flex'} bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex-col gap-4`}>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">Criar Pergunta Customizada</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Crie desafios personalizados para a Giovanna focar</p>
                      </div>

                      <form onSubmit={handleCreateCustomQuestion} className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Texto da Pergunta</label>
                          <textarea
                            rows={2}
                            placeholder="Ex: Mário tinha 5 balas, deu duas para João e chupou uma. Quantas sobraram?"
                            value={newQuestionText}
                            onChange={(e) => setNewQuestionText(e.target.value)}
                            className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-indigo-400 resize-none"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Opção Correta</label>
                            <input
                              type="text"
                              placeholder="2"
                              value={newCorrectAnswer}
                              onChange={(e) => setNewCorrectAnswer(e.target.value)}
                              className="bg-emerald-50/50 border border-emerald-100 focus:border-emerald-400 px-3 py-2 rounded-xl text-xs text-emerald-800 focus:outline-none"
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Distrator B</label>
                            <input
                              type="text"
                              placeholder="3"
                              value={newOptionB}
                              onChange={(e) => setNewOptionB(e.target.value)}
                              className="bg-rose-50/50 border border-rose-100 focus:border-rose-300 px-3 py-2 rounded-xl text-xs text-rose-800 focus:outline-none"
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Distrator C</label>
                            <input
                              type="text"
                              placeholder="1"
                              value={newOptionC}
                              onChange={(e) => setNewOptionC(e.target.value)}
                              className="bg-rose-50/50 border border-rose-100 focus:border-rose-300 px-3 py-2 rounded-xl text-xs text-rose-800 focus:outline-none"
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Distrator D</label>
                            <input
                              type="text"
                              placeholder="4"
                              value={newOptionD}
                              onChange={(e) => setNewOptionD(e.target.value)}
                              className="bg-rose-50/50 border border-rose-100 focus:border-rose-300 px-3 py-2 rounded-xl text-xs text-rose-800 focus:outline-none"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recompensa (Pontos)</label>
                          <select
                            value={newPointsReward}
                            onChange={(e) => setNewPointsReward(e.target.value)}
                            className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-indigo-400"
                          >
                            <option value="10">10 pontos (Fácil)</option>
                            <option value="15">15 pontos (Médio)</option>
                            <option value="20">20 pontos (Difícil)</option>
                            <option value="30">30 pontos (Mega Desafio!)</option>
                          </select>
                        </div>

                        <button
                          type="submit"
                          disabled={submittingQuestion}
                          className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs py-3 w-full rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          {submittingQuestion ? "Cadastrando..." : "Cadastrar Questão"}
                        </button>
                      </form>

                      {questionMessage && (
                        <div className={`p-3 rounded-lg text-xs font-bold border ${
                          questionMessage.type === "success" 
                            ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                            : "bg-rose-50 border-rose-100 text-rose-800"
                        }`}>
                          {questionMessage.text}
                        </div>
                      )}
                    </div>

                    {/* Lista de Questões Customizadas Ativas */}
                    <div className={`${parentTab === 'perguntas' ? 'flex' : 'hidden lg:flex'} bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex-col gap-4`}>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">Perguntas Especiais Cadastradas</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Veja e exclua questões personalizadas ativas</p>
                      </div>

                      {customQuestions.length === 0 ? (
                        <div className="text-center py-6 text-slate-400 text-xs font-semibold border-2 border-dashed border-slate-100 rounded-2xl">
                          Nenhuma questão especial ativa no momento.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 max-h-64 overflow-y-auto">
                          {customQuestions.map((cq) => (
                            <div
                              key={cq.id}
                              className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-start justify-between gap-3 text-xs"
                            >
                              <div className="flex-1">
                                <p className="font-extrabold text-slate-700 leading-normal">{cq.question}</p>
                                <div className="flex gap-2 items-center text-[10px] text-slate-400 font-bold mt-1.5">
                                  <span className="text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                                    Correta: {cq.correct_answer}
                                  </span>
                                  <span>•</span>
                                  <span>{cq.points_reward} Pts</span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDeleteCustomQuestion(cq.id)}
                                className="text-rose-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                                title="Excluir questão"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                </div>

                {/* Histórico Recente de Tentativas (Log Completo de Acertos e Erros) */}
                <div className={`${parentTab === 'historico' ? 'flex' : 'hidden lg:flex'} bg-white rounded-3xl p-6 border border-slate-100 shadow-xl flex-col gap-4`}>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm">Histórico Recente de Respostas da Giovanna</h3>
                    <p className="text-slate-400 text-xs mt-0.5">Monitore em tempo real as respostas corretas e erradas que ela deu</p>
                  </div>

                  {attempts.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs font-semibold border border-slate-100 rounded-2xl">
                      Giovanna ainda não resolveu nenhuma questão.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5 max-h-[400px] overflow-y-auto pr-1">
                      {attempts.map((att) => (
                        <div
                          key={att.id}
                          className="bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-black text-slate-800 truncate" title={att.question}>
                              {att.question}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 font-bold">
                              <span className="text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-1.5 py-0.5 rounded">
                                {formatOperationName(att.operation)}
                              </span>
                              <span>•</span>
                              <span>{new Date(att.created_at).toLocaleString("pt-BR")}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {att.correct === 1 ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                                Acertou (+{att.points_gained} pts) ✅
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-rose-50 border border-rose-100 text-rose-700 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                                Errou ❌
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="w-full mt-auto bg-white border-t border-slate-100 py-6 text-center text-xs font-bold text-slate-400">
        Feito com ❤️ pelo Papai Leonardo para a Giovanna • {new Date().getFullYear()}
      </footer>

    </div>
  );
}
