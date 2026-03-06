import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameContext } from '../context/GameContext';
import { Clock, Play, Pause, RotateCcw, X } from 'lucide-react';

const QuestionModal = ({ question, category, qKey, onClose }) => {
    const { state, dispatch } = useGameContext();
    const { teams, gameConfig } = state;

    const [timeLeft, setTimeLeft] = useState(gameConfig.timePerQuestion);
    const [isRunning, setIsRunning] = useState(true);
    const [showAnswer, setShowAnswer] = useState(false);
    const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || null);

    // Beep Audio handling (simplified using browser Audio API)
    // We won't use real audio files to keep it MVP-friendly and dependency-free,
    // but we could trigger an oscillator or a base64 sound. 
    // For MVP: visual cues replacing beeps, or an Alert when time is up.

    useEffect(() => {
        if (!isRunning || timeLeft <= 0) return;

        const timerId = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [isRunning, timeLeft]);

    useEffect(() => {
        if (timeLeft === 0 && isRunning) {
            setIsRunning(false);
            // "beep" visual/audio effect can be integrated here
        }
    }, [timeLeft, isRunning]);

    const toggleTimer = () => setIsRunning(!isRunning);

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(gameConfig.timePerQuestion);
    };

    const handleScore = (isCorrect, isPass = false) => {
        dispatch({
            type: 'ANSWER_QUESTION',
            payload: {
                teamId: selectedTeamId,
                questionKey: qKey,
                isCorrect,
                isPass,
                pointsChange: isPass ? 0 : (isCorrect ? question.value : (gameConfig.allowNegative ? -question.value : 0))
            }
        });
        onClose();
    };

    const isTimeUp = timeLeft === 0;
    const progressPercent = (timeLeft / gameConfig.timePerQuestion) * 100;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '2rem'
        }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 50 }}
                style={{
                    background: 'var(--color-bg-base)',
                    border: '1px solid var(--color-primary)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: '0 0 40px rgba(14, 165, 233, 0.3)',
                    width: '100%', maxWidth: '900px',
                    display: 'flex', flexDirection: 'column',
                    overflow: 'hidden'
                }}
            >
                {/* Header Section */}
                <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ color: 'var(--color-primary)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>{category.name}</div>
                        <div style={{ color: 'var(--color-warning)', fontSize: '2rem', fontWeight: '900', fontFamily: 'var(--font-family-heading)', lineHeight: '1', textShadow: '0 0 10px rgba(245, 158, 11, 0.5)' }}>${question.value}</div>
                    </div>
                    <button onClick={onClose} style={{ color: 'var(--color-text-secondary)', padding: '0.5rem' }}><X size={24} /></button>
                </div>

                {/* Question Content */}
                <div style={{ padding: '3rem 2rem', textAlign: 'center', minHeight: '250px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', lineHeight: '1.3' }}>{question.pregunta}</h2>

                    {question.type === 'opcion_multiple' && !showAnswer && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                            {question.opciones.map((op, idx) => (
                                <div key={idx} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '1.25rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    <span style={{ color: 'var(--color-primary)', marginRight: '0.5rem', fontWeight: 'bold' }}>{String.fromCharCode(65 + idx)})</span> {op}
                                </div>
                            ))}
                        </div>
                    )}

                    {showAnswer && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '2rem' }}>
                            <div style={{ color: 'var(--color-success)', fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Respuesta Correcta:</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>{question.respuesta_correcta}</div>
                            <div style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>{question.explicacion}</div>
                        </motion.div>
                    )}
                </div>

                {/* Controls Section */}
                <div style={{ padding: '1.5rem', background: 'var(--color-bg-surface)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>

                    {/* Timer Bar */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isTimeUp ? 'var(--color-danger)' : 'white', fontWeight: 'bold' }}>
                                <Clock size={16} /> {isTimeUp ? '¡TIEMPO AGOTADO!' : `${timeLeft}s`}
                            </span>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={toggleTimer} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
                                    {isRunning ? <Pause size={14} /> : <Play size={14} />} {isRunning ? 'Pausar' : 'Reanudar'}
                                </button>
                                <button onClick={resetTimer} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}><RotateCcw size={14} /> Reiniciar</button>
                            </div>
                        </div>
                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                            <motion.div
                                initial={false}
                                animate={{ width: `${progressPercent}%`, backgroundColor: isTimeUp ? 'var(--color-danger)' : (progressPercent < 25 ? 'var(--color-warning)' : 'var(--color-primary)') }}
                                style={{ height: '100%' }}
                                transition={{ duration: 1, ease: "linear" }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <label style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Equipo responde:</label>
                            <select
                                value={selectedTeamId || ''}
                                onChange={(e) => setSelectedTeamId(Number(e.target.value))}
                                style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: '1rem' }}
                            >
                                {teams.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {!showAnswer ? (
                                <button onClick={() => setShowAnswer(true)} className="btn btn-outline">Ver Respuesta</button>
                            ) : (
                                <>
                                    <button onClick={() => handleScore(false, true)} className="btn btn-outline" style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-text-secondary)' }}>Nadie (Pasar)</button>
                                    <button onClick={() => handleScore(false)} className="btn" style={{ background: 'var(--color-danger)' }}>Incorrecta {gameConfig.allowNegative ? `(-${question.value})` : ''}</button>
                                    <button onClick={() => handleScore(true)} className="btn" style={{ background: 'var(--color-success)' }}>Correcta (+{question.value})</button>
                                </>
                            )}
                        </div>
                    </div>

                </div>
            </motion.div>
        </div>
    );
};

export default QuestionModal;
