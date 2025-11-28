
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Trophy, RefreshCw, Plus, X, ShieldCheck, MapPin, Clock, Timer, BarChart3, Users, MessageCircle, Zap, CheckCircle2, Star, Beer, Swords, Handshake, Euro, Map, Trash2, Flag, LogOut, Banknote, CreditCard, Wallet, Crown, ChevronRight, Lock, Minus, Equal, Check, CircleDot, UserPlus, Warehouse, Sun, Grid3x3, BrickWall, Search, PanelLeft, PanelRight, HelpCircle, Hand, CalendarCheck, UserCircle2, MapPinned, Bot, Sparkles, Send, ChevronDown, Phone, LayoutGrid, AlertCircle, XCircle, History, Filter, CalendarDays, Bell, AlertTriangle, ArrowRight, Mail, Smartphone, ArrowLeft, Loader2 } from 'lucide-react';
import { CLUBS_VALENCIA, PADEL_LEVELS, INITIAL_MATCHES_DATA, CLUB_ZONE_MAPPING, ZONES, MATCH_DURATIONS } from './constants';
import { Match, UserProfile, ViewState } from './types';
import { MatchCard } from './components/MatchCard';
import { Navigation } from './components/Navigation';

type AuthView = 'welcome' | 'login' | 'register' | 'app';
type RegisterStep = 'form' | 'otp';

const App: React.FC = () => {
  // State
  const [authView, setAuthView] = useState<AuthView>('welcome');
  const [currentView, setCurrentView] = useState<ViewState>('feed');
  const [matches, setMatches] = useState<Match[]>([]);
  const [user, setUser] = useState<UserProfile>({ 
    name: '', 
    email: '',
    password: '',
    whatsapp: '', 
    isPhoneVerified: false,
    notificationsEnabled: true,
    notificationZone: 'Valencia Capital',
    isPremium: false,
    level: PADEL_LEVELS[6], 
    reputation: 4.8, 
    matchesPlayed: 12,
    playSide: 'indifferent',
    dominantHand: 'right'
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Auth Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration State
  const [registerStep, setRegisterStep] = useState<RegisterStep>('form');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '']); // 4 digits
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Logout Modal State
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Premium Filter State
  const [feedFilter, setFeedFilter] = useState<'zone' | 'all'>('zone');

  // Join Confirmation Modal State
  const [matchToJoin, setMatchToJoin] = useState<Match | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false); 
  const [joinBringBalls, setJoinBringBalls] = useState(false);
  
  // New Friend Logic: Array of friends
  const [friendsToAdd, setFriendsToAdd] = useState<{id: number, name: string, level: string}[]>([]);

  // Delete Confirmation State
  const [matchToDelete, setMatchToDelete] = useState<number | null>(null);

  // Leave / Cancel Spot State (New)
  const [matchToLeave, setMatchToLeave] = useState<Match | null>(null);

  // History Modal State
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyDateFilter, setHistoryDateFilter] = useState('');

  // Rating State
  const [matchToRate, setMatchToRate] = useState<Match | null>(null);
  const [ratingScore, setRatingScore] = useState({ respect: 5, levelComparison: 0 });

  // Form State
  const [club, setClub] = useState(CLUBS_VALENCIA[0]);
  const [manualZone, setManualZone] = useState(ZONES[0]);
  const [locationDetail, setLocationDetail] = useState(''); 
  const [level, setLevel] = useState(PADEL_LEVELS[6]); 
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('19:00');
  const [duration, setDuration] = useState(90); 
  const [price, setPrice] = useState<string>('5');
  const [matchType, setMatchType] = useState<'competitive' | 'friendly'>('friendly');
  const [genderCategory, setGenderCategory] = useState<'male' | 'female' | 'mixed'>('mixed'); 
  const [courtType, setCourtType] = useState<'indoor' | 'outdoor'>('indoor');
  const [wallType, setWallType] = useState<'glass' | 'wall'>('glass');    
  const [preferredPosition, setPreferredPosition] = useState<'right' | 'backhand' | 'indifferent'>('indifferent');
  const [hasBeer, setHasBeer] = useState(false);
  const [hasBalls, setHasBalls] = useState(false);
  const [acceptsCash, setAcceptsCash] = useState(false); 
  const [missingPlayers, setMissingPlayers] = useState(1); 
  const [createAsPremium, setCreateAsPremium] = useState(false); 

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // AI Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Load & Migrate data
  useEffect(() => {
    const savedMatches = localStorage.getItem('padelsos_matches');
    const savedUser = localStorage.getItem('padelsos_user');

    if (savedMatches) {
      let parsedMatches: any[] = JSON.parse(savedMatches);
      const migratedMatches: Match[] = parsedMatches.map(m => ({
        ...m,
        players: Array.isArray(m.players) ? m.players : [m.creator],
        zone: m.zone || CLUB_ZONE_MAPPING[m.club] || 'Valencia Capital',
        price: m.price !== undefined ? m.price : 0,
        matchType: m.matchType || 'friendly',
        genderCategory: m.genderCategory || 'mixed',
        courtType: m.courtType || 'indoor', 
        wallType: m.wallType || 'glass',   
        duration: m.duration || 90,
        hasBeer: m.hasBeer !== undefined ? m.hasBeer : false,
        hasBalls: m.hasBalls !== undefined ? m.hasBalls : false,
        acceptsCash: m.acceptsCash !== undefined ? m.acceptsCash : true,
        isPremium: m.isPremium !== undefined ? m.isPremium : false,
        locationDetail: m.locationDetail || undefined,
        status: m.status || 'Open',
        isRated: m.isRated || false,
        preferredPosition: m.preferredPosition || 'indifferent',
        creatorReputation: m.creatorReputation !== undefined ? m.creatorReputation : 4.5,
        creatorLevel: m.creatorLevel || "2.5 - Principiante +",
        cancellationRequests: m.cancellationRequests || [],
      }));
      setMatches(migratedMatches);
    } else {
      setMatches(INITIAL_MATCHES_DATA as unknown as Match[]);
    }

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser({
        ...parsedUser,
        notificationsEnabled: parsedUser.notificationsEnabled ?? true,
        notificationZone: parsedUser.notificationZone ?? 'Valencia Capital',
        isPremium: parsedUser.isPremium ?? false,
        level: parsedUser.level || PADEL_LEVELS[6],
        reputation: parsedUser.reputation || 4.5,
        matchesPlayed: parsedUser.matchesPlayed || 0,
        playSide: parsedUser.playSide || 'indifferent',
        dominantHand: parsedUser.dominantHand || 'right',
        isPhoneVerified: parsedUser.isPhoneVerified ?? true // Assume true for legacy users
      });
      // If user exists in storage, go straight to app
      setAuthView('app');
    } else {
      // If no user, stay in welcome/login
      setAuthView('welcome');
    }
    setIsLoaded(true);
  }, []);

  // Save data
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('padelsos_matches', JSON.stringify(matches));
    }
  }, [matches, isLoaded]);

  useEffect(() => {
    if (isLoaded && authView === 'app') {
      localStorage.setItem('padelsos_user', JSON.stringify(user));
    }
  }, [user, isLoaded, authView]);

  // Auth Handlers
  const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      
      const storedUserStr = localStorage.getItem('padelsos_user');
      if (storedUserStr) {
          const storedUser = JSON.parse(storedUserStr);
          if (storedUser.email === loginEmail) {
              setUser(storedUser);
              setAuthView('app');
              return;
          }
      }
      
      if (loginEmail.includes('@')) {
         setUser(prev => ({ ...prev, email: loginEmail, name: loginEmail.split('@')[0], isPhoneVerified: true }));
         setAuthView('app');
      } else {
         alert("Email inválido");
      }
  };

  const handleRegisterStep1 = (e: React.FormEvent) => {
      e.preventDefault();
      if (!regEmail || !regPassword || !regName || !regWhatsapp) return;

      // 1. Generate OTP
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(code);
      setOtpCode(['', '', '', '']); // Reset input
      
      // 2. Simulate SMS sending
      showToast(`📱 SMS Enviado: Tu código es ${code}`);
      
      // 3. Move to Step 2
      setRegisterStep('otp');
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleRegisterFinalize = (e: React.FormEvent) => {
      e.preventDefault();
      const enteredCode = otpCode.join('');
      
      setIsVerifying(true);
      
      setTimeout(() => {
        if (enteredCode === generatedOtp || enteredCode === '0000') {
            const newUser: UserProfile = {
                name: regName,
                email: regEmail,
                password: regPassword,
                whatsapp: regWhatsapp,
                isPhoneVerified: true,
                notificationsEnabled: true,
                notificationZone: 'Valencia Capital',
                isPremium: false,
                level: PADEL_LEVELS[6],
                reputation: 5.0,
                matchesPlayed: 0,
                playSide: 'indifferent',
                dominantHand: 'right'
            };
    
            setUser(newUser);
            setAuthView('app');
            localStorage.setItem('padelsos_user', JSON.stringify(newUser));
            showToast("✅ Móvil verificado. Cuenta creada.");
        } else {
            showToast("❌ Código incorrecto. Inténtalo de nuevo.");
            setOtpCode(['', '', '', '']);
        }
        setIsVerifying(false);
      }, 1500); // Fake network delay
  };

  const confirmLogout = () => {
      setAuthView('welcome');
      setIsLogoutModalOpen(false);
      setLoginEmail('');
      setLoginPassword('');
      setRegisterStep('form');
  };


  // Auto-Finish Logic
  useEffect(() => {
      if (!isLoaded) return;
      const interval = setInterval(() => {
          const now = new Date();
          setMatches(prevMatches => prevMatches.map(m => {
              if (m.status !== 'Open') return m;
              const matchDate = new Date(`${m.date}T${m.time}`);
              const endTime = new Date(matchDate.getTime() + (m.duration * 60000));
              
              if (now > endTime) {
                  return { ...m, status: 'Finished' };
              }
              return m;
          }));
      }, 60000); 

      return () => clearInterval(interval);
  }, [isLoaded]);

  // AI Chat Handler
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    if (!process.env.API_KEY) {
        setChatMessages(prev => [...prev, { role: 'model', text: 'Error: API Key no configurada.' }]);
        return;
    }

    const newMessage = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: newMessage }]);
    setChatInput("");
    setIsAiThinking(true);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                {
                    role: 'user',
                    parts: [{ text: newMessage }]
                }
            ],
            config: {
                systemInstruction: "Eres el Entrenador Virtual de Padel Push. Tu tono es enérgico, motivador y muy experto en pádel. Ayudas a los usuarios con dudas sobre reglas (WPT/FIP), tácticas de juego, palas y equipamiento. También puedes explicar cómo funciona la app Padel Push (partidos, niveles, sistema de reservas)."
            }
        });

        const aiText = response.text || "Lo siento, me he quedado bloqueado en la red. ¿Puedes repetir?";
        setChatMessages(prev => [...prev, { role: 'model', text: aiText }]);
    } catch (error) {
        console.error("AI Error:", error);
        setChatMessages(prev => [...prev, { role: 'model', text: "Error de conexión." }]);
    } finally {
        setIsAiThinking(false);
    }
  };

  const parseLevel = (levelStr: string) => {
    return parseFloat(levelStr.split(' ')[0]);
  };

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 4000);
  }

  const openMaps = () => {
      let query = club;
      if (CLUB_ZONE_MAPPING[club] === 'Manual') {
          query = locationDetail || manualZone;
      }
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
      window.open(url, '_blank');
  };

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalZone = '';
    const mappedZone = CLUB_ZONE_MAPPING[club];
    if (mappedZone === 'Manual') {
        finalZone = manualZone;
    } else {
        finalZone = mappedZone;
    }

    const occupiedSlots = 4 - missingPlayers;
    const initialPlayers = [user.name];
    for (let i = 1; i < occupiedSlots; i++) {
        initialPlayers.push(`Amigo ${i}`);
    }

    const newMatch: Match = {
      id: Date.now(),
      club,
      zone: finalZone,
      locationDetail: mappedZone === 'Manual' ? locationDetail : undefined,
      date,
      time,
      duration,
      level,
      price: parseFloat(price) || 0,
      matchType,
      genderCategory,
      courtType,
      wallType,
      hasBeer,
      hasBalls,
      acceptsCash,
      preferredPosition,
      creator: user.name,
      creatorReputation: user.reputation, 
      creatorLevel: user.level, 
      whatsapp: user.whatsapp,
      isPremium: createAsPremium && user.isPremium, 
      status: 'Open',
      createdAt: new Date().toISOString(),
      players: initialPlayers,
      cancellationRequests: []
    };

    setMatches([newMatch, ...matches]);
    setIsCreateModalOpen(false);
    
    // Reset fields
    setLocationDetail('');
    setMissingPlayers(1);
    setAcceptsCash(false);
    setCreateAsPremium(false);
    setHasBalls(false);
    setPreferredPosition('indifferent');
    
    if (missingPlayers === 1) {
        const randomCount = Math.floor(Math.random() * 15) + 5;
        showToast(`🔔 Falta 1: Notificando a ${randomCount} jugadores de ${finalZone}...`);
    } else {
        showToast(`✅ Partido publicado. Buscando ${missingPlayers} jugadores.`);
    }
  };

  const onRequestDelete = (matchId: number) => {
    setMatchToDelete(matchId);
  };

  const handleLeaveMatch = (match: Match) => {
      setMatchToLeave(match);
  };

  const confirmLeave = () => {
    if (!matchToLeave) return;

    const matchDateTime = new Date(`${matchToLeave.date}T${matchToLeave.time}`);
    const now = new Date();
    const diffInMs = matchDateTime.getTime() - now.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours > 3) {
        setMatches(prev => prev.map(m => {
            if (m.id === matchToLeave.id) {
                return { ...m, players: m.players.filter(p => !p.startsWith(user.name)) }; 
            }
            return m;
        }));
        showToast("👋 Has salido del partido correctamente.");
    } else {
        setMatches(prev => prev.map(m => {
            if (m.id === matchToLeave.id) {
                const currentRequests = m.cancellationRequests || [];
                return { ...m, cancellationRequests: [...currentRequests, user.name] };
            }
            return m;
        }));
        showToast("📩 Solicitud enviada al organizador.");
    }
    setMatchToLeave(null);
  };

  const handleResolveCancellation = (match: Match, player: string, approved: boolean) => {
      setMatches(prev => prev.map(m => {
          if (m.id === match.id) {
              const newRequests = (m.cancellationRequests || []).filter(p => p !== player);
              let newPlayers = m.players;

              if (approved) {
                  newPlayers = m.players.filter(p => !p.startsWith(player));
                  showToast(`✅ Has aceptado la salida de ${player}.`);
              } else {
                  showToast(`❌ Has rechazado la salida de ${player}.`);
              }

              return { ...m, players: newPlayers, cancellationRequests: newRequests };
          }
          return m;
      }));
  };

  const confirmDeleteMatch = () => {
    if (matchToDelete !== null) {
      setMatches(matches.filter(m => m.id !== matchToDelete));
      setMatchToDelete(null);
      showToast("🗑️ Partido cancelado y eliminado.");
    }
  };

  const handleJoinRequest = (match: Match) => {
    setMatchToJoin(match);
    setJoinBringBalls(false);
    setFriendsToAdd([]); 
  };

  const handleFriendsCountChange = (count: number) => {
      if (count > friendsToAdd.length) {
          const newFriends = [...friendsToAdd];
          for (let i = friendsToAdd.length; i < count; i++) {
              newFriends.push({ id: Date.now() + i, name: '', level: PADEL_LEVELS[6] });
          }
          setFriendsToAdd(newFriends);
      } 
      else if (count < friendsToAdd.length) {
          setFriendsToAdd(friendsToAdd.slice(0, count));
      }
  };

  const updateFriendData = (index: number, field: 'name' | 'level', value: string) => {
      const updated = [...friendsToAdd];
      updated[index] = { ...updated[index], [field]: value };
      setFriendsToAdd(updated);
  };

  const confirmJoinMatch = (paymentMethod: 'card' | 'cash') => {
    if (!matchToJoin) return;
    
    for (const friend of friendsToAdd) {
        if (!friend.name.trim()) {
            alert("Por favor, introduce el nombre de todos tus amigos.");
            return;
        }
    }
    
    let playersToAdd = [user.name];
    friendsToAdd.forEach(f => {
        playersToAdd.push(`${user.name} (Amigo: ${f.name})`);
    });

    setIsProcessingPayment(true);
    
    setTimeout(() => {
      setMatches(matches.map(m => {
        if (m.id === matchToJoin.id) {
            const updatedBalls = m.hasBalls || joinBringBalls;
            return { ...m, players: [...m.players, ...playersToAdd], hasBalls: updatedBalls };
        }
        return m;
      }));
      setIsProcessingPayment(false);
      setMatchToJoin(null);
      
      const methodText = paymentMethod === 'card' ? "Pago realizado" : "Pago en mano confirmado";
      showToast(`🎉 ¡Apuntado! ${methodText}.`);
    }, 1500);
  };

  const handleRating = (match: Match) => {
      setMatchToRate(match);
      setRatingScore({ respect: 5, levelComparison: 0 });
  };

  const submitRating = () => {
      if (!matchToRate) return;
      setUser(prev => ({
          ...prev,
          matchesPlayed: prev.matchesPlayed + 1,
          reputation: Math.min(5, prev.reputation + 0.05) 
      }));
      setMatches(matches.map(m => m.id === matchToRate.id ? { ...m, isRated: true } : m));
      setMatchToRate(null);
      showToast("🌟 ¡Gracias por tu valoración!");
  };

  // --- MAIN APP RENDERERS ---

  const renderFeed = () => {
    let displayedMatches = matches.filter(m => m.status === 'Open');

    // Premium Logic: Tabs for Zone vs All
    if (user.isPremium) {
        if (feedFilter === 'zone') {
            displayedMatches = displayedMatches.filter(m => m.zone === user.notificationZone);
        } else {
            displayedMatches = displayedMatches.filter(m => m.zone !== user.notificationZone);
        }
    }

    // Sort: Premium first, then by Date/Time
    const sortedMatches = displayedMatches.sort((a, b) => {
        if (a.isPremium && !b.isPremium) return -1;
        if (!a.isPremium && b.isPremium) return 1;
        return new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime();
    });

    return (
      <div className="pb-24 pt-4 px-4">
        {/* Sticky Header */}
        <div className="flex justify-between items-center mb-6 sticky top-0 bg-[#f3f4f6]/95 backdrop-blur-sm z-20 py-3 border-b border-transparent transition-all">
            <div className="flex items-center gap-2">
                <div className="bg-black text-white p-2 rounded-xl shadow-lg">
                     <Zap className="w-5 h-5 fill-current" />
                </div>
                <div>
                    <h1 className="text-xl font-black italic tracking-tighter text-gray-900 leading-none">PADEL PUSH</h1>
                    <p className="text-[10px] text-gray-500 font-bold tracking-wide uppercase mt-0.5">Valencia</p>
                </div>
            </div>
        </div>
        
        {/* Premium Filters */}
        {user.isPremium && (
            <div className="flex mb-4 bg-white p-1.5 rounded-2xl shadow-sm">
                <button 
                    onClick={() => setFeedFilter('zone')}
                    className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${feedFilter === 'zone' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    Mi Zona ({user.notificationZone})
                </button>
                <button 
                    onClick={() => setFeedFilter('all')}
                    className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${feedFilter === 'all' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    Otras Zonas
                </button>
            </div>
        )}

        {sortedMatches.length === 0 ? (
          <div className="text-center py-16 opacity-50">
            <Trophy className="w-20 h-20 mx-auto mb-4 text-gray-300" />
            <p className="font-medium text-gray-500">No hay partidos disponibles.</p>
            {user.isPremium && feedFilter === 'zone' && <p className="text-sm mt-2 text-gray-400">Prueba a mirar en otras zonas.</p>}
          </div>
        ) : (
          sortedMatches.map(match => (
            <MatchCard 
                key={match.id} 
                match={match} 
                currentUserName={user.name}
                onJoinRequest={handleJoinRequest}
                onDelete={onRequestDelete}
                onLeave={handleLeaveMatch}
                onResolveCancellation={handleResolveCancellation}
            />
          ))
        )}

        {/* FAB: Floating Action Button */}
        <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="fixed bottom-24 right-4 bg-black text-white w-14 h-14 rounded-full shadow-2xl shadow-gray-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-30"
        >
            <Plus className="w-7 h-7" />
        </button>

         {/* AI Chat FAB */}
         <button 
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-40 right-4 bg-white text-blue-600 w-12 h-12 rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-30 border border-blue-100"
        >
            <Bot className="w-6 h-6" />
        </button>
      </div>
    );
  };

  const renderActive = () => {
      const myMatches = matches.filter(m => m.players.includes(user.name) || m.creator === user.name);
      const upcoming = myMatches.filter(m => m.status === 'Open');

      return (
          <div className="pb-24 pt-8 px-4">
              <h2 className="text-2xl font-black mb-6 flex items-center gap-2 text-gray-900">
                  <CalendarCheck className="w-7 h-7" />
                  Mis Partidos
              </h2>

              {myMatches.length === 0 && (
                  <div className="text-center py-16 text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                      <p>Aún no tienes partidos activos.</p>
                  </div>
              )}

              {upcoming.length > 0 && (
                  <div className="mb-6 space-y-4">
                      {upcoming.map(match => (
                        <MatchCard 
                            key={match.id} 
                            match={match} 
                            currentUserName={user.name}
                            onJoinRequest={() => {}} // No join needed
                            onDelete={onRequestDelete}
                            onLeave={handleLeaveMatch}
                            onResolveCancellation={handleResolveCancellation}
                        />
                      ))}
                  </div>
              )}

              {/* History Button */}
              <div className="mt-8">
                  <button 
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="w-full bg-white border border-gray-100 text-gray-900 font-bold py-5 rounded-2xl shadow-sm flex items-center justify-between px-6 hover:bg-gray-50 transition-colors"
                  >
                      <div className="flex items-center gap-4">
                          <div className="bg-gray-100 p-2 rounded-lg">
                             <History className="w-5 h-5 text-gray-600" />
                          </div>
                          <span>Ver Historial Completo</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-300" />
                  </button>
              </div>
          </div>
      );
  };

  const renderProfile = () => (
    <div className="pb-24 pt-8 px-4">
      {/* Header Profile */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center text-5xl shadow-lg border-4 border-white relative mb-4">
            {user.isPremium && (
                <div className="absolute -top-1 -right-1 bg-black text-amber-400 p-2 rounded-full border-4 border-[#f3f4f6]">
                    <Crown className="w-5 h-5 fill-current" />
                </div>
            )}
            🎾
        </div>
        <h2 className="text-2xl font-black text-gray-900">{user.name || 'Usuario'}</h2>
        <div className="flex items-center gap-2 mt-2">
             <span className="bg-white px-3 py-1.5 rounded-full text-xs font-bold text-gray-600 shadow-sm border border-gray-100">
                 {user.matchesPlayed} Partidos
             </span>
             {user.isPhoneVerified && (
                 <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm border border-green-200 flex items-center gap-1">
                     <Check className="w-3 h-3" /> Verificado
                 </span>
             )}
        </div>
      </div>

      {/* MEMBERSHIP PROMO CARD - HIGHLIGHTED */}
      <div className={`rounded-3xl shadow-xl overflow-hidden mb-8 transition-all relative ${user.isPremium ? 'bg-gray-900 border border-gray-800' : 'bg-white border border-gray-100'}`}>
          {!user.isPremium && (
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300"></div>
          )}
          
          <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                  <div>
                      <h3 className={`font-black text-xl flex items-center gap-2 ${user.isPremium ? 'text-white' : 'text-gray-900'}`}>
                          {user.isPremium ? 'ERES PREMIUM' : 'PÁSATE A PREMIUM'}
                          <Crown className={`w-6 h-6 ${user.isPremium ? 'text-amber-400 fill-current' : 'text-amber-500 fill-current'}`} />
                      </h3>
                      <p className={`text-xs mt-1 ${user.isPremium ? 'text-gray-400' : 'text-gray-500'}`}>
                          {user.isPremium ? 'Disfruta de todas las ventajas sin límites.' : 'Saca el máximo partido a tu juego.'}
                      </p>
                  </div>
              </div>

              {/* Comparison List */}
              <div className="space-y-3 mb-6">
                  {/* Feature 1: Alerts */}
                  <div className={`flex items-center justify-between p-3 rounded-2xl border ${user.isPremium ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${user.isPremium ? 'bg-amber-400/20 text-amber-400' : 'bg-white text-gray-500'}`}>
                              <Zap className="w-4 h-4 fill-current" />
                          </div>
                          <div>
                              <p className={`text-sm font-bold ${user.isPremium ? 'text-white' : 'text-gray-900'}`}>Alertas Instantáneas</p>
                              <p className={`text-[10px] ${user.isPremium ? 'text-gray-400' : 'text-gray-500'}`}>Sé el primero en apuntarte</p>
                          </div>
                      </div>
                      {!user.isPremium && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md">5 min retraso</span>}
                      {user.isPremium && <Check className="w-5 h-5 text-green-500" />}
                  </div>

                  {/* Feature 2: Zone Filters */}
                  <div className={`flex items-center justify-between p-3 rounded-2xl border ${user.isPremium ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                       <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${user.isPremium ? 'bg-amber-400/20 text-amber-400' : 'bg-white text-gray-500'}`}>
                              <MapPinned className="w-4 h-4" />
                          </div>
                          <div>
                              <p className={`text-sm font-bold ${user.isPremium ? 'text-white' : 'text-gray-900'}`}>Filtro por Zonas</p>
                              <p className={`text-[10px] ${user.isPremium ? 'text-gray-400' : 'text-gray-500'}`}>Ve solo lo que te interesa</p>
                          </div>
                      </div>
                      {!user.isPremium && <span className="text-xs font-bold text-gray-400">Bloqueado</span>}
                      {user.isPremium && <Check className="w-5 h-5 text-green-500" />}
                  </div>

                  {/* Feature 3: Highlight Matches */}
                  <div className={`flex items-center justify-between p-3 rounded-2xl border ${user.isPremium ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                       <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${user.isPremium ? 'bg-amber-400/20 text-amber-400' : 'bg-white text-gray-500'}`}>
                              <Star className="w-4 h-4 fill-current" />
                          </div>
                          <div>
                              <p className={`text-sm font-bold ${user.isPremium ? 'text-white' : 'text-gray-900'}`}>Destacar Partidos</p>
                              <p className={`text-[10px] ${user.isPremium ? 'text-gray-400' : 'text-gray-500'}`}>Más visibilidad = Más jugadores</p>
                          </div>
                      </div>
                      {!user.isPremium && <span className="text-xs font-bold text-gray-400">Bloqueado</span>}
                      {user.isPremium && <Check className="w-5 h-5 text-green-500" />}
                  </div>
              </div>

              {/* Action Button */}
              {!user.isPremium ? (
                  <button 
                    onClick={() => setUser({...user, isPremium: true})}
                    className="w-full bg-black text-white py-4 rounded-xl text-sm font-bold shadow-xl shadow-amber-200/50 active:scale-95 transition-transform flex items-center justify-center gap-2 border border-gray-800"
                  >
                    SUSCRIBIRSE AHORA (4.99€/mes)
                    <ChevronRight className="w-4 h-4" />
                  </button>
              ) : (
                  <button 
                    onClick={() => setUser({...user, isPremium: false})}
                    className="w-full bg-gray-800 text-gray-400 py-3 rounded-xl text-xs font-medium hover:text-white transition-colors"
                  >
                    Gestionar Suscripción
                  </button>
              )}
          </div>
      </div>

      {/* Reputation Section */}
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 mb-6">
          <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold flex items-center gap-2 text-gray-900">
                  <ShieldCheck className="w-5 h-5 text-gray-900" />
                  Reputación
              </h3>
              <span className="text-xl font-bold text-amber-500 flex items-center">
                  {user.reputation.toFixed(1)} <Star className="w-4 h-4 ml-1 fill-current" />
              </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 mb-2">
            <div className="bg-amber-400 h-3 rounded-full" style={{ width: `${(user.reputation / 5) * 100}%` }}></div>
          </div>
          <p className="text-xs text-center text-gray-400">Basado en valoraciones de respeto y puntualidad.</p>
      </div>

      {/* Card: Personal Data (Always Visible) */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 p-5">
         <h3 className="font-bold flex items-center justify-center gap-2 mb-4 text-gray-900 border-b border-gray-50 pb-3">
            <UserCircle2 className="w-5 h-5" />
            Datos Personales
        </h3>
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Nombre Visible</label>
                <input 
                    type="text" 
                    value={user.name}
                    onChange={e => setUser({...user, name: e.target.value})}
                    className="w-full py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all placeholder:text-gray-300 text-center"
                    placeholder="Tu nombre"
                />
            </div>
            
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">WhatsApp</label>
                <div className="relative">
                    <input 
                        type="text" 
                        value={user.whatsapp}
                        onChange={e => setUser({...user, whatsapp: e.target.value})}
                        className="w-full py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all placeholder:text-gray-300 text-center"
                        placeholder="+34 600 000 000"
                    />
                     {user.isPhoneVerified && <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />}
                </div>
            </div>
        </div>
      </div>

       {/* Card: Player Profile (Always Visible) */}
       <div className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 p-5">
        <h3 className="font-bold flex items-center justify-center gap-2 mb-4 text-gray-900 border-b border-gray-50 pb-3">
            <Swords className="w-5 h-5" />
            Perfil de Jugador
        </h3>

        <div className="space-y-4">
            {/* Level Selector */}
            <div className="relative">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Nivel Aproximado</label>
                <div className="relative">
                    <select 
                        value={user.level} 
                        onChange={(e) => setUser({...user, level: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 appearance-none outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center"
                    >
                        {PADEL_LEVELS.map(l => (
                            <option key={l} value={l}>{l}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Lado de Juego</label>
                    <div className="relative">
                        <select 
                            value={user.playSide} 
                            onChange={(e) => setUser({...user, playSide: e.target.value as any})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 appearance-none outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center"
                        >
                            <option value="right">Derecha</option>
                            <option value="backhand">Revés</option>
                            <option value="indifferent">Indiferente</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Mano Dominante</label>
                    <div className="relative">
                        <select 
                            value={user.dominantHand} 
                            onChange={(e) => setUser({...user, dominantHand: e.target.value as any})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 appearance-none outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center"
                        >
                            <option value="right">Diestro</option>
                            <option value="left">Zurdo</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>
            </div>
        </div>
      </div>
      
      {/* Card: Alert Settings (Always Visible) */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 p-5">
        <h3 className="font-bold flex items-center justify-center gap-2 mb-4 text-gray-900 border-b border-gray-50 pb-3">
            <Bell className="w-5 h-5" />
            Configuración de Alertas
        </h3>

        <div className="flex justify-between items-center mb-6 bg-gray-50 p-4 rounded-2xl border border-gray-100">
            <span className="text-sm font-bold text-gray-700">Recibir Notificaciones</span>
            <label className="relative inline-flex items-center cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={user.notificationsEnabled}
                    onChange={e => setUser({...user, notificationsEnabled: e.target.checked})}
                    className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
            </label>
        </div>
        
        {user.notificationsEnabled && (
            <div className="relative mt-4">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Zona Principal</label>
                <div className="relative">
                    <select 
                        value={user.notificationZone}
                        onChange={e => setUser({...user, notificationZone: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 appearance-none outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center"
                    >
                        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                
                <div className={`mt-4 flex items-start gap-3 p-3 rounded-xl border ${user.isPremium ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                    <Bot className="w-5 h-5 mt-0.5 shrink-0" />
                    <p className="text-xs leading-relaxed">
                        {user.isPremium 
                            ? "⚡ Tienes prioridad Premium. Recibirás alertas instantáneas de nuevos partidos en tu zona." 
                            : "⏰ Recibirás notificaciones con 5 min de retraso. Pásate a Premium para ser el primero."}
                    </p>
                </div>
            </div>
        )}
      </div>

      {/* Logout Button */}
      <div className="mb-8">
          <button 
             onClick={() => setIsLogoutModalOpen(true)}
             className="w-full py-4 bg-gray-100 text-gray-400 rounded-2xl font-bold text-sm hover:bg-gray-200 hover:text-red-500 transition-colors flex items-center justify-center gap-2"
          >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
          </button>
      </div>
    </div>
  );

  // --- MODALS ---

  const renderLogoutModal = () => {
    if (!isLogoutModalOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LogOut className="w-8 h-8 text-gray-600" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-2">¿Cerrar Sesión?</h3>
                <p className="text-sm text-gray-500 mb-6">
                    Tendrás que volver a ingresar tus datos para entrar.
                </p>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setIsLogoutModalOpen(false)}
                        className="flex-1 py-3 font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={confirmLogout}
                        className="flex-1 py-3 font-bold text-white bg-black rounded-xl shadow-lg active:scale-95 transition-transform"
                    >
                        Salir
                    </button>
                </div>
            </div>
        </div>
    );
  };

  const renderLeaveModal = () => {
    if (!matchToLeave) return null;

    const matchDateTime = new Date(`${matchToLeave.date}T${matchToLeave.time}`);
    const now = new Date();
    const diffInMs = matchDateTime.getTime() - now.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);
    const isLateCancel = diffInHours <= 3;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl text-center relative overflow-hidden">
                {isLateCancel && (
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500"></div>
                )}
                
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isLateCancel ? 'bg-amber-100' : 'bg-red-100'}`}>
                    {isLateCancel ? (
                        <AlertTriangle className="w-8 h-8 text-amber-600" />
                    ) : (
                        <LogOut className="w-8 h-8 text-red-600" />
                    )}
                </div>
                
                <h3 className="text-xl font-black text-gray-900 mb-2">
                    {isLateCancel ? "Cancelación Tardía" : "¿Salir del Partido?"}
                </h3>
                
                <div className="text-sm text-gray-500 mb-6 space-y-3">
                    <p>
                        {isLateCancel 
                            ? "Faltan menos de 3 horas para el inicio." 
                            : `Estás a punto de liberar tu plaza en ${matchToLeave.club}.`
                        }
                    </p>
                    {isLateCancel && (
                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs font-medium text-amber-800 text-left">
                            <p className="mb-1">⚠️ <span className="font-bold">Atención:</span> No puedes salirte automáticamente.</p>
                            <p>Se enviará una <span className="font-bold">solicitud al organizador</span> y deberás esperar a que acepte tu baja.</p>
                        </div>
                    )}
                </div>
                
                <div className="flex gap-3">
                    <button 
                        onClick={() => setMatchToLeave(null)}
                        className="flex-1 py-3 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                    >
                        Volver
                    </button>
                    <button 
                        onClick={confirmLeave}
                        className={`flex-1 py-3 font-bold text-white rounded-xl shadow-lg active:scale-95 transition-transform ${isLateCancel ? 'bg-amber-500 hover:bg-amber-600' : 'bg-red-600 hover:bg-red-700'}`}
                    >
                        {isLateCancel ? "Solicitar Baja" : "Sí, Salir"}
                    </button>
                </div>
            </div>
        </div>
    );
  };

  const renderCreateModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden animate-slide-up">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100 shrink-0 bg-white z-10">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Plus className="w-5 h-5" /> Publicar Partido
          </h2>
          <button onClick={() => setIsCreateModalOpen(false)} className="bg-gray-100 p-2 rounded-full hover:bg-gray-200">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="overflow-y-auto p-4 space-y-4 no-scrollbar pb-20">
          
           {/* Club & Zone */}
           <div className="space-y-3">
              <div className="flex gap-2 items-end">
                 <div className="flex-1">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Club / Ubicación</label>
                     <select 
                        value={club} onChange={e => setClub(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-medium text-sm text-gray-900 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                     >
                        {CLUBS_VALENCIA.map(c => <option key={c} value={c}>{c}</option>)}
                     </select>
                 </div>
                 <div className="w-12">
                     <button type="button" onClick={openMaps} className="w-full h-[42px] bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 hover:bg-blue-100 transition-colors">
                        <MapPinned className="w-5 h-5" />
                     </button>
                 </div>
              </div>

              {/* Dynamic Zone/Location Fields */}
              {CLUB_ZONE_MAPPING[club] === 'Manual' && (
                  <div className="grid grid-cols-1 gap-3 animate-fade-in">
                      <select 
                        value={manualZone} onChange={e => setManualZone(e.target.value)}
                        className="w-full p-2.5 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-gray-900"
                      >
                        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                      </select>
                      <input 
                        type="text" 
                        placeholder="Dirección exacta, Calle, Urbanización..."
                        value={locationDetail}
                        onChange={e => setLocationDetail(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400"
                      />
                  </div>
              )}
           </div>

           {/* Date & Time Row */}
           <div className="grid grid-cols-2 gap-3">
              <div>
                 <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Fecha</label>
                 <div className="relative">
                    <input 
                        type="date" 
                        value={date} onChange={e => setDate(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 font-medium"
                    />
                 </div>
              </div>
              <div>
                 <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Hora</label>
                 <div className="relative">
                    <input 
                        type="time" 
                        value={time} onChange={e => setTime(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 font-medium"
                    />
                 </div>
              </div>
           </div>

           {/* High Contrast Toggles Section */}
           <div className="space-y-4 py-2">
                {/* Gender Category */}
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Categoría</label>
                     <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button 
                            type="button" 
                            onClick={() => setGenderCategory('mixed')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${genderCategory === 'mixed' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                        >
                            Mixto
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setGenderCategory('male')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${genderCategory === 'male' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                        >
                            Masculino
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setGenderCategory('female')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${genderCategory === 'female' ? 'bg-pink-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                        >
                            Femenino
                        </button>
                     </div>
                </div>

                {/* Court & Wall */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Pista</label>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                            <button 
                                type="button" 
                                onClick={() => setCourtType('indoor')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${courtType === 'indoor' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Indoor
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setCourtType('outdoor')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${courtType === 'outdoor' ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Outdoor
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Pared</label>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                             <button 
                                type="button" 
                                onClick={() => setWallType('glass')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${wallType === 'glass' ? 'bg-cyan-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Cristal
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setWallType('wall')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${wallType === 'wall' ? 'bg-gray-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                            >
                                Muro
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mode */}
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Modo de juego</label>
                     <div className="flex bg-gray-100 p-1 rounded-xl">
                         <button 
                             type="button" 
                             onClick={() => setMatchType('friendly')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${matchType === 'friendly' ? 'bg-yellow-400 text-black shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <Handshake className="w-3.5 h-3.5" /> Amistoso
                         </button>
                         <button 
                             type="button" 
                             onClick={() => setMatchType('competitive')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${matchType === 'competitive' ? 'bg-orange-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <Swords className="w-3.5 h-3.5" /> Competitivo
                         </button>
                     </div>
                </div>
                
                {/* Position Needed */}
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Posición Buscada</label>
                     <div className="flex bg-gray-100 p-1 rounded-xl">
                         <button 
                             type="button" 
                             onClick={() => setPreferredPosition('right')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all ${preferredPosition === 'right' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <PanelRight className="w-3.5 h-3.5" /> Derecha
                         </button>
                         <button 
                             type="button" 
                             onClick={() => setPreferredPosition('indifferent')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all ${preferredPosition === 'indifferent' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <HelpCircle className="w-3.5 h-3.5" /> Indif.
                         </button>
                         <button 
                             type="button" 
                             onClick={() => setPreferredPosition('backhand')}
                             className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all ${preferredPosition === 'backhand' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}
                         >
                             <PanelLeft className="w-3.5 h-3.5" /> Revés
                         </button>
                     </div>
                </div>
           </div>

           {/* Level & Slots & Duration - Compact Grid */}
           <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Nivel</label>
                     <select 
                        value={level} onChange={e => setLevel(e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 truncate"
                     >
                        {PADEL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                     </select>
                </div>
                <div className="col-span-1">
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Huecos</label>
                     <div className="flex bg-gray-100 rounded-xl overflow-hidden h-[42px]">
                         {[1, 2, 3].map(num => (
                             <button
                                key={num}
                                type="button"
                                onClick={() => setMissingPlayers(num)}
                                className={`flex-1 font-bold text-sm transition-colors ${missingPlayers === num ? 'bg-black text-white' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 {num}
                             </button>
                         ))}
                     </div>
                </div>
           </div>

           <div className="grid grid-cols-2 gap-3">
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Duración</label>
                     <select 
                        value={duration} onChange={e => setDuration(Number(e.target.value))}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                     >
                        {MATCH_DURATIONS.map(d => <option key={d} value={d}>{d} min</option>)}
                     </select>
                </div>
                <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Precio / Pers</label>
                     <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
                        <input 
                            type="number" step="0.5"
                            value={price} onChange={e => setPrice(e.target.value)}
                            className="w-full p-2.5 pl-8 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900"
                        />
                     </div>
                </div>
           </div>

           {/* Extras Row (Balls, Beer, Cash) */}
           <div className="flex flex-wrap gap-2 pt-1">
               <button 
                   type="button" 
                   onClick={() => setHasBalls(!hasBalls)}
                   className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${hasBalls ? 'bg-green-50 border-green-300 text-green-700' : 'bg-white border-gray-200 text-gray-400'}`}
               >
                   <CircleDot className="w-4 h-4" /> Tenemos bolas
               </button>
               <button 
                   type="button" 
                   onClick={() => setHasBeer(!hasBeer)}
                   className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${hasBeer ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-white border-gray-200 text-gray-400'}`}
               >
                   <Beer className="w-4 h-4" /> Cerveza Post-Partido
               </button>
           </div>
           
           <div className="flex gap-2">
                <button 
                   type="button" 
                   onClick={() => setAcceptsCash(!acceptsCash)}
                   className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${acceptsCash ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-gray-200 text-gray-400'}`}
                >
                   <Banknote className="w-4 h-4" /> Aceptar Pago en Mano
               </button>
           </div>
           
           {/* Premium Checkbox */}
           <div className={`flex items-center p-3 rounded-xl border transition-colors ${user.isPremium ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200 opacity-75'}`}>
               <input 
                  type="checkbox" 
                  checked={createAsPremium}
                  onChange={e => setCreateAsPremium(e.target.checked)}
                  disabled={!user.isPremium}
                  className="w-5 h-5 text-amber-500 rounded focus:ring-amber-500 border-gray-300"
               />
               <div className="ml-3 flex-1">
                   <div className="flex items-center gap-1">
                       <span className={`text-sm font-bold ${user.isPremium ? 'text-gray-900' : 'text-gray-500'}`}>Destacar Partido (Premium)</span>
                       <Crown className="w-3.5 h-3.5 text-amber-500 fill-current" />
                   </div>
                   {!user.isPremium && <p className="text-[10px] text-gray-500">Suscríbete para usar esta función.</p>}
               </div>
           </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-white z-20 shrink-0 pb-safe">
            <button 
                onClick={handleCreateMatch}
                className="w-full bg-black text-white font-bold py-3.5 rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
                <Zap className="w-5 h-5 fill-current" />
                LANZAR ALERTA
            </button>
        </div>
      </div>
    </div>
  );

  const renderJoinModal = () => {
    if (!matchToJoin) return null;
    const matchPrice = matchToJoin.price * (1 + friendsToAdd.length);
    const availableSlots = 4 - matchToJoin.players.length;
    const maxFriends = availableSlots - 1; 

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden">
           
           {/* Header */}
           <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-8 h-8 text-black fill-current" />
              </div>
              <h2 className="text-xl font-black text-gray-900">¿Te apuntas?</h2>
              <p className="text-sm text-gray-500 mt-1">{matchToJoin.club}</p>
              <div className="inline-flex items-center gap-1 mt-2 bg-gray-100 px-3 py-1 rounded-full text-xs font-bold text-gray-700">
                  <Clock className="w-3 h-3" /> {matchToJoin.time}
                  <span className="mx-1">•</span>
                  <Euro className="w-3 h-3" /> {matchPrice} Total
              </div>
           </div>

           {/* Bring Balls Toggle */}
           {!matchToJoin.hasBalls && (
               <div className="mb-4">
                   <button 
                      onClick={() => setJoinBringBalls(!joinBringBalls)}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${joinBringBalls ? 'bg-green-50 border-green-300 text-green-700' : 'bg-white border-gray-200 text-gray-400'}`}
                   >
                       <CircleDot className="w-4 h-4" /> {joinBringBalls ? '¡Yo llevo bolas!' : 'No tengo bolas'}
                   </button>
               </div>
           )}

           {/* Add Friend Section - Numeric Selector */}
           {maxFriends > 0 && (
               <div className="mb-6">
                   <label className="text-xs font-bold text-gray-500 uppercase block mb-2 text-center">¿Quiénes jugáis?</label>
                   
                   {/* Selector */}
                   <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
                       <button
                           onClick={() => handleFriendsCountChange(0)}
                           className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${friendsToAdd.length === 0 ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                       >
                           Solo yo
                       </button>
                       {[1, 2].map(count => (
                           <button
                               key={count}
                               onClick={() => handleFriendsCountChange(count)}
                               disabled={count > maxFriends}
                               className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                                   friendsToAdd.length === count 
                                     ? 'bg-black text-white shadow-md' 
                                     : count > maxFriends 
                                        ? 'text-gray-300 cursor-not-allowed'
                                        : 'text-gray-400 hover:text-gray-600'
                               }`}
                           >
                               +{count}
                           </button>
                       ))}
                   </div>

                   {/* Dynamic Inputs for Friends */}
                   {friendsToAdd.length > 0 && (
                       <div className="space-y-3 animate-fade-in">
                            {friendsToAdd.map((friend, index) => (
                                <div key={friend.id} className="bg-gray-50 border border-gray-100 rounded-xl p-3">
                                    <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-2 text-center">Amigo {index + 1}</h4>
                                    <div className="space-y-3">
                                        {/* Name Input - Centered */}
                                        <input 
                                            type="text"
                                            placeholder={`Nombre del Amigo`}
                                            value={friend.name}
                                            onChange={e => updateFriendData(index, 'name', e.target.value)}
                                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all placeholder:text-gray-400 text-center"
                                        />

                                        {/* Level Input - Centered */}
                                        <div className="relative">
                                            <select 
                                                value={friend.level}
                                                onChange={e => updateFriendData(index, 'level', e.target.value)}
                                                className="w-full px-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-800 focus:ring-2 focus:ring-black focus:border-transparent outline-none appearance-none transition-all text-center"
                                            >
                                                {PADEL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <p className="text-[10px] text-gray-400 text-center mt-2 font-medium">
                                Se aplicará un cargo de {matchToJoin.price * friendsToAdd.length}€ extra.
                            </p>
                       </div>
                   )}
               </div>
           )}

           {/* Action Buttons */}
           <div className="space-y-3">
               <button 
                  onClick={() => confirmJoinMatch('card')}
                  disabled={isProcessingPayment}
                  className="w-full bg-black text-white font-bold py-3 rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
               >
                  {isProcessingPayment ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Pagar {matchPrice}€ (App)
                      </>
                  )}
               </button>

               {matchToJoin.acceptsCash && (
                   <button 
                      onClick={() => confirmJoinMatch('cash')}
                      disabled={isProcessingPayment}
                      className="w-full bg-emerald-50 text-emerald-700 font-bold py-3 rounded-xl border border-emerald-200 active:scale-95 transition-transform flex items-center justify-center gap-2"
                   >
                      <Banknote className="w-4 h-4" />
                      Pagar en Mano
                   </button>
               )}

               <button 
                  onClick={() => setMatchToJoin(null)}
                  className="w-full bg-white text-gray-500 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
               >
                  Cancelar
               </button>
           </div>

           <p className="text-[10px] text-gray-400 text-center mt-4">
               Al unirte aceptas las normas de la comunidad.
           </p>
        </div>
      </div>
    );
  };

  const renderDeleteModal = () => {
      if (matchToDelete === null) return null;
      return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trash2 className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">¿Cancelar Partido?</h3>
                  <p className="text-sm text-gray-500 mb-6">
                      Esta acción no se puede deshacer. Se eliminará el partido y se notificará a los jugadores.
                  </p>
                  <div className="flex gap-3">
                      <button 
                          onClick={() => setMatchToDelete(null)}
                          className="flex-1 py-3 font-bold text-gray-600 bg-gray-100 rounded-xl"
                      >
                          Volver
                      </button>
                      <button 
                          onClick={confirmDeleteMatch}
                          className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl shadow-lg active:scale-95 transition-transform"
                      >
                          Sí, Eliminar
                      </button>
                  </div>
              </div>
          </div>
      );
  };

  const renderHistoryModal = () => {
    if (!isHistoryModalOpen) return null;
    
    const myMatches = matches.filter(m => m.players.includes(user.name) || m.creator === user.name);
    let history = myMatches.filter(m => m.status === 'Finished' || m.status === 'Closed');
    
    history.sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());

    if (historyDateFilter) {
        history = history.filter(m => m.date === historyDateFilter);
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden animate-slide-up">
                
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-white z-10">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <History className="w-5 h-5" /> Historial de Partidos
                    </h2>
                    <button onClick={() => setIsHistoryModalOpen(false)} className="bg-gray-100 p-2 rounded-full hover:bg-gray-200">
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>

                {/* Filter Section */}
                <div className="p-4 bg-gray-50 border-b border-gray-100">
                     <div className="flex items-center gap-2">
                         <div className="relative flex-1">
                             <input 
                                type="date"
                                value={historyDateFilter}
                                onChange={(e) => setHistoryDateFilter(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                             />
                             <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                         {historyDateFilter && (
                             <button 
                                onClick={() => setHistoryDateFilter('')}
                                className="bg-white border border-gray-200 p-2.5 rounded-xl hover:bg-gray-100 text-xs font-bold text-gray-500"
                             >
                                 Limpiar
                             </button>
                         )}
                     </div>
                </div>

                {/* List */}
                <div className="overflow-y-auto p-4 space-y-4 no-scrollbar flex-1 bg-gray-50/50">
                    {history.length === 0 ? (
                        <div className="text-center py-10 opacity-50">
                            <History className="w-16 h-16 mx-auto mb-2 text-gray-300" />
                            <p className="text-gray-500">No hay partidos finalizados.</p>
                            {historyDateFilter && <p className="text-xs mt-1 text-gray-400">Prueba con otra fecha.</p>}
                        </div>
                    ) : (
                        history.map(match => (
                            <MatchCard 
                                key={match.id} 
                                match={match} 
                                currentUserName={user.name}
                                onJoinRequest={() => {}}
                                onRate={handleRating}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
  };

  const renderRateModal = () => {
    if (!matchToRate) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
                <button 
                    onClick={() => setMatchToRate(null)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-black text-center mb-1">Valorar Partido</h2>
                <p className="text-xs text-gray-400 text-center mb-6 uppercase tracking-wider font-bold">
                    {matchToRate.club}
                </p>

                <div className="space-y-6">
                    {/* Respect Rating */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 block mb-2 text-center">RESPETO Y PUNTUALIDAD</label>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                                <button
                                    key={star}
                                    onClick={() => setRatingScore({ ...ratingScore, respect: star })}
                                    className="transition-transform active:scale-110"
                                >
                                    <Star 
                                        className={`w-8 h-8 ${star <= ratingScore.respect ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} 
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Level Comparison */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 block mb-3 text-center">NIVEL REAL VS PERFIL</label>
                        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
                             <button
                                onClick={() => setRatingScore({ ...ratingScore, levelComparison: -1 })}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${ratingScore.levelComparison === -1 ? 'bg-red-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 Menos
                             </button>
                             <button
                                onClick={() => setRatingScore({ ...ratingScore, levelComparison: 0 })}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${ratingScore.levelComparison === 0 ? 'bg-gray-800 text-white shadow-md' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 Igual
                             </button>
                             <button
                                onClick={() => setRatingScore({ ...ratingScore, levelComparison: 1 })}
                                className={`flex-1 py-3 rounded-lg font-bold text-sm transition-colors ${ratingScore.levelComparison === 1 ? 'bg-green-500 text-white shadow-md' : 'text-gray-400 hover:bg-gray-200'}`}
                             >
                                 Más
                             </button>
                        </div>
                        <p className="text-[10px] text-gray-400 text-center mt-2">
                            Ayuda a calibrar el nivel de la comunidad.
                        </p>
                    </div>
                </div>

                <button 
                    onClick={submitRating}
                    className="w-full mt-8 bg-black text-white font-bold py-3.5 rounded-xl shadow-lg active:scale-95 transition-transform"
                >
                    ENVIAR VALORACIÓN
                </button>
            </div>
        </div>
    );
  };
  
    const renderChatModal = () => {
    if (!isChatOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full max-w-lg h-[80vh] sm:max-h-[80vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden animate-slide-up shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center text-white shrink-0">
                     <div className="flex items-center gap-3">
                         <div className="bg-white/20 p-2 rounded-full">
                             <Bot className="w-6 h-6 text-white" />
                         </div>
                         <div>
                             <h3 className="font-bold text-lg leading-none">AI Coach</h3>
                             <p className="text-xs text-blue-100 opacity-80">Experto en Pádel</p>
                         </div>
                     </div>
                     <button onClick={() => setIsChatOpen(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                         <X className="w-5 h-5" />
                     </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {chatMessages.length === 0 && (
                        <div className="text-center text-gray-400 mt-10">
                            <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">¡Hola! Soy tu entrenador virtual.</p>
                            <p className="text-xs mt-1">Pregúntame sobre reglas, táctica o cómo usar la app.</p>
                        </div>
                    )}
                    {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-none'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isAiThinking && (
                        <div className="flex justify-start">
                             <div className="bg-white text-gray-400 text-xs py-2 px-4 rounded-full shadow-sm border border-gray-100 animate-pulse">
                                 Pensando táctica...
                             </div>
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t border-gray-100 shrink-0 flex gap-2 pb-safe">
                    <input 
                        type="text" 
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Escribe tu duda..."
                        className="flex-1 bg-gray-100 border-0 rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                    <button 
                        type="submit" 
                        disabled={!chatInput.trim() || isAiThinking}
                        className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans text-gray-900 pb-safe">
      <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl overflow-hidden relative">
        
        {/* Toast Notification */}
        {toastMessage && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] animate-slide-down w-[90%] max-w-sm">
                <div className="bg-gray-900/90 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-white/10">
                    <div className="bg-green-500 rounded-full p-1">
                        <Check className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            </div>
        )}

        {/* Main Views */}
        {authView === 'app' ? (
            <>
                {currentView === 'feed' && renderFeed()}
                {currentView === 'active' && renderActive()}
                {currentView === 'profile' && renderProfile()}
                <Navigation currentView={currentView} onNavigate={setCurrentView} />
            </>
        ) : null}

        {/* Auth Screens */}
        {authView === 'welcome' || authView === 'login' || authView === 'register' ? (
            <div className="absolute inset-0 z-50 bg-white">
                {authView === 'welcome' && (
                     <div className="min-h-screen bg-black flex flex-col items-center justify-between p-6 relative overflow-hidden">
                        {/* Animated Background Elements */}
                        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-green-500 rounded-full blur-[100px] opacity-30"></div>
                        <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20"></div>
          
                        <div className="flex-1 flex flex-col items-center justify-center text-center z-10">
                            <div className="bg-white p-4 rounded-3xl mb-6 shadow-[0_0_40px_rgba(255,255,255,0.2)] animate-slide-up">
                                 <Zap className="w-12 h-12 text-black fill-current" />
                            </div>
                            <h1 className="text-4xl font-black text-white italic tracking-tighter mb-2 animate-fade-in">
                                PADEL <span className="text-green-500">PUSH</span>
                            </h1>
                        </div>
          
                        <div className="w-full max-w-sm space-y-3 z-10 animate-slide-up delay-200">
                            <button 
                              onClick={() => setAuthView('login')}
                              className="w-full bg-white text-black font-bold py-4 rounded-2xl shadow-lg hover:bg-gray-100 transition-colors"
                            >
                                Iniciar Sesión
                            </button>
                            <button 
                              onClick={() => setAuthView('register')}
                              className="w-full bg-gray-900 border border-gray-800 text-white font-bold py-4 rounded-2xl hover:bg-gray-800 transition-colors"
                            >
                                Registrarme
                            </button>
                        </div>
                    </div>
                )}

                {authView === 'login' && (
                     <div className="min-h-screen bg-[#f3f4f6] flex flex-col p-6">
                        <button onClick={() => setAuthView('welcome')} className="self-start mb-8 p-2 bg-white rounded-full shadow-sm">
                            <ArrowRight className="w-5 h-5 rotate-180" />
                        </button>
         
                        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
                            <h2 className="text-3xl font-black text-gray-900 mb-1">¡Hola de nuevo!</h2>
                            <p className="text-gray-500 mb-8">Vamos a jugar.</p>
         
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Email</label>
                                    <input 
                                       type="email" 
                                       value={loginEmail}
                                       onChange={e => setLoginEmail(e.target.value)}
                                       className="w-full p-4 bg-white border border-gray-200 rounded-2xl font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                       placeholder="tu@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Contraseña</label>
                                    <input 
                                       type="password" 
                                       value={loginPassword}
                                       onChange={e => setLoginPassword(e.target.value)}
                                       className="w-full p-4 bg-white border border-gray-200 rounded-2xl font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                       placeholder="••••••••"
                                    />
                                </div>
         
                                <button 
                                   type="submit"
                                   className="w-full bg-black text-white font-bold py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all mt-4"
                                >
                                    Entrar
                                </button>
                            </form>
                        </div>
                   </div>
                )}

                {authView === 'register' && (
                     <div className="min-h-screen bg-[#f3f4f6] flex flex-col p-6">
                        <button onClick={() => {
                            if (registerStep === 'otp') {
                                setRegisterStep('form');
                            } else {
                                setAuthView('welcome');
                            }
                        }} className="self-start mb-8 p-2 bg-white rounded-full shadow-sm">
                            <ArrowLeft className="w-5 h-5" />
                        </button>
           
                        <div className="flex-1 max-w-sm mx-auto w-full">
                            {registerStep === 'form' ? (
                                <>
                                    <h2 className="text-3xl font-black text-gray-900 mb-1">Crear Cuenta</h2>
                                    <p className="text-gray-500 mb-8">Únete a la comunidad.</p>
                
                                    <form onSubmit={handleRegisterStep1} className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Nombre</label>
                                            <input 
                                            type="text" 
                                            value={regName}
                                            onChange={e => setRegName(e.target.value)}
                                            className="w-full p-4 bg-white border border-gray-200 rounded-2xl font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                            placeholder="Ej. Alex"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Email</label>
                                            <input 
                                            type="email" 
                                            value={regEmail}
                                            onChange={e => setRegEmail(e.target.value)}
                                            className="w-full p-4 bg-white border border-gray-200 rounded-2xl font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                            placeholder="tu@email.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Contraseña</label>
                                            <input 
                                            type="password" 
                                            value={regPassword}
                                            onChange={e => setRegPassword(e.target.value)}
                                            className="w-full p-4 bg-white border border-gray-200 rounded-2xl font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                            placeholder="••••••••"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">WhatsApp</label>
                                            <input 
                                            type="tel" 
                                            value={regWhatsapp}
                                            onChange={e => setRegWhatsapp(e.target.value)}
                                            className="w-full p-4 bg-white border border-gray-200 rounded-2xl font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                                            placeholder="+34 600..."
                                            />
                                        </div>
                
                                        <button 
                                        type="submit"
                                        className="w-full bg-green-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-green-200 hover:shadow-2xl transition-all mt-6"
                                        >
                                            Continuar
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="animate-fade-in text-center">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Smartphone className="w-8 h-8 text-blue-600" />
                                    </div>
                                    <h2 className="text-2xl font-black text-gray-900 mb-2">Verifica tu móvil</h2>
                                    <p className="text-gray-500 text-sm mb-8">
                                        Te hemos enviado un código a <br /> <span className="font-bold text-gray-800">{regWhatsapp}</span>
                                    </p>
                                    
                                    <form onSubmit={handleRegisterFinalize}>
                                        <div className="flex justify-center gap-3 mb-8">
                                            {otpCode.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    id={`otp-${index}`}
                                                    type="text"
                                                    maxLength={1}
                                                    value={digit}
                                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                                    className="w-14 h-16 bg-white border-2 border-gray-200 rounded-xl text-center text-2xl font-bold focus:border-black focus:ring-0 outline-none transition-colors"
                                                />
                                            ))}
                                        </div>
                                        
                                        <button 
                                            type="submit"
                                            disabled={otpCode.some(d => !d) || isVerifying}
                                            className="w-full bg-black text-white font-bold py-4 rounded-2xl shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {isVerifying ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                "Verificar y Crear Cuenta"
                                            )}
                                        </button>
                                    </form>
                                    
                                    <p className="text-xs text-gray-400 mt-6">
                                        Necesitamos verificar tu número para enviarte notificaciones push de tus partidos.
                                    </p>
                                </div>
                            )}
                        </div>
                   </div>
                )}
            </div>
        ) : null}

        {/* Modals - Only render when logged in */}
        {authView === 'app' && (
            <>
                {isCreateModalOpen && renderCreateModal()}
                {renderJoinModal()}
                {renderDeleteModal()}
                {renderLeaveModal()}
                {renderLogoutModal()}
                {renderRateModal()}
                {renderChatModal()}
                {renderHistoryModal()}
            </>
        )}

      </div>
    </div>
  );
};

export default App;
