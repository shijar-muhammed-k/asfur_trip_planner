import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { getApiErrorMessage, post } from "../../api/api";
import type { AiChatRequest, AiChatResponse } from "../../api/types";
import { AiMessageText } from "./AiMessageText";
import "./AiChatWidget.css";

interface WidgetMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: string;
    isError?: boolean;
}

const SUGGESTIONS = [
    "Desert camping & stargazing escape",
    "Romantic getaway with scenic sunsets",
    "Relaxing mountain nature trip for 2",
];

const QUICK_CHIPS = [
    "Stargazing",
    "Romantic",
    "Nature",
    "Culture",
    "Relaxation",
];

const MAX_MESSAGE_LENGTH = 4000;

function nowTimeLabel(): string {
    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date());
}

export function AiChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<WidgetMessage[]>([]);
    const [threadId, setThreadId] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const endRef = useRef<HTMLDivElement | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const idCounterRef = useRef(0);
    const sessionRef = useRef(0);

    const nextId = (prefix: string) => {
        idCounterRef.current += 1;
        return `${prefix}-${idCounterRef.current}`;
    };

    useEffect(() => {
        if (isOpen) {
            endRef.current?.scrollIntoView({ behavior: "smooth" });
            textareaRef.current?.focus();
        }
    }, [isOpen, messages.length, isLoading]);

    const handleReset = () => {
        sessionRef.current += 1;
        setIsLoading(false);
        setMessages([]);
        setThreadId(null);
        setInputValue("");
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.focus();
        }
    };

    const sendMessage = async (rawText: string) => {
        const text = rawText.trim();
        if (!text || isLoading || text.length > MAX_MESSAGE_LENGTH) return;

        const currentSession = sessionRef.current;
        const currentThreadId = threadId;

        const userMsg: WidgetMessage = {
            id: nextId("wu"),
            role: "user",
            content: text,
            timestamp: nowTimeLabel(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInputValue("");
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
        setIsLoading(true);

        try {
            const payload: AiChatRequest = {
                message: text,
                ...(currentThreadId ? { thread_id: currentThreadId } : {}),
            };
            const response = await post<AiChatResponse, AiChatRequest>(
                "/ai-planner/",
                payload,
                { timeout: 60000 },
            );

            if (sessionRef.current !== currentSession) return;

            if (response.thread_id) {
                setThreadId(response.thread_id);
            }

            setMessages((prev) => [
                ...prev,
                {
                    id: nextId("wa"),
                    role: "assistant",
                    content: response.message,
                    timestamp: nowTimeLabel(),
                },
            ]);
        } catch (err) {
            if (sessionRef.current !== currentSession) return;
            setMessages((prev) => [
                ...prev,
                {
                    id: nextId("we"),
                    role: "assistant",
                    content: getApiErrorMessage(
                        err,
                        "Could not reach the AI planner. Please try again.",
                    ),
                    timestamp: nowTimeLabel(),
                    isError: true,
                },
            ]);
        } finally {
            if (sessionRef.current === currentSession) {
                setIsLoading(false);
            }
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void sendMessage(inputValue);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void sendMessage(inputValue);
        }
    };

    const handleInputChange = (value: string) => {
        setInputValue(value);
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
        }
    };

    const handleChipClick = (chip: string) => {
        const next = inputValue.trim() ? `${inputValue.trim()}, ${chip}` : chip;
        handleInputChange(next);
        textareaRef.current?.focus();
    };

    return (
        <div className="ai-widget">
            {isOpen && (
                <section
                    className="ai-widget__panel"
                    role="dialog"
                    aria-label="Asfur AI Planner Chat"
                >
                    <header className="ai-widget__header">
                        <div className="ai-widget__header-left">
                            <span
                                className="ai-widget__badge"
                                aria-hidden="true"
                            >
                                <Sparkles size={16} strokeWidth={2.2} />
                            </span>
                            <div>
                                <h2 className="ai-widget__title">
                                    Asfur AI Planner
                                </h2>
                            </div>
                        </div>

                        <div className="ai-widget__header-actions">
                            <Link
                                to="/ai-planner"
                                className="ai-widget__icon-btn"
                                onClick={() => setIsOpen(false)}
                                aria-label="Open full Trip Studio"
                                title="Open full Trip Studio"
                            >
                                <ArrowUpRight size={16} />
                            </Link>
                            {messages.length > 0 && (
                                <button
                                    type="button"
                                    className="ai-widget__icon-btn"
                                    onClick={handleReset}
                                    aria-label="New chat"
                                    title="New chat"
                                >
                                    <RotateCcw size={15} />
                                </button>
                            )}
                            <button
                                type="button"
                                className="ai-widget__icon-btn"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close AI chat"
                                title="Close"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    </header>

                    <div className="ai-widget__messages">
                        {messages.length === 0 ? (
                            <div className="ai-widget__empty">
                                <span
                                    className="ai-widget__empty-icon"
                                    aria-hidden="true"
                                >
                                    <Sparkles size={22} />
                                </span>
                                <p className="ai-widget__empty-title">
                                    Where would you like to go?
                                </p>

                                <div className="ai-widget__suggestions">
                                    {SUGGESTIONS.map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            className="ai-widget__suggestion"
                                            onClick={() =>
                                                void sendMessage(item)
                                            }
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="ai-widget__thread">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`ai-widget-msg ai-widget-msg--${msg.role}`}
                                    >
                                        <div
                                            className={`ai-widget-msg__bubble ${
                                                msg.isError
                                                    ? "ai-widget-msg__bubble--error"
                                                    : ""
                                            }`}
                                        >
                                            {msg.role === "assistant" &&
                                            !msg.isError ? (
                                                <AiMessageText
                                                    text={msg.content}
                                                />
                                            ) : (
                                                msg.content
                                            )}
                                        </div>
                                        <span className="ai-widget-msg__time">
                                            {msg.timestamp}
                                        </span>
                                    </div>
                                ))}

                                {isLoading && (
                                    <div className="ai-widget-msg ai-widget-msg--assistant">
                                        <div className="ai-widget-msg__bubble ai-widget-msg__typing">
                                            <span />
                                            <span />
                                            <span />
                                        </div>
                                    </div>
                                )}

                                <div ref={endRef} />
                            </div>
                        )}
                    </div>

                    <div className="ai-widget__composer-wrap">
                        <div className="ai-widget__chips hide-scrollbar">
                            {QUICK_CHIPS.map((chip) => (
                                <button
                                    key={chip}
                                    type="button"
                                    className="ai-widget__chip"
                                    onClick={() => handleChipClick(chip)}
                                    disabled={isLoading}
                                >
                                    + {chip}
                                </button>
                            ))}
                        </div>

                        <form
                            className="ai-widget__composer"
                            onSubmit={handleSubmit}
                        >
                            <textarea
                                ref={textareaRef}
                                rows={1}
                                maxLength={MAX_MESSAGE_LENGTH}
                                className="ai-widget__input"
                                placeholder="Ask AI about packages & departures..."
                                value={inputValue}
                                onChange={(e) =>
                                    handleInputChange(e.target.value)
                                }
                                onKeyDown={handleKeyDown}
                                aria-label="Message AI Planner"
                                disabled={isLoading}
                            />
                            <button
                                type="submit"
                                className="ai-widget__send"
                                disabled={!inputValue.trim() || isLoading}
                                aria-label="Send message"
                            >
                                <Send size={15} strokeWidth={2.2} />
                            </button>
                        </form>
                    </div>
                </section>
            )}

            <button
                type="button"
                className={`ai-widget__fab ${isOpen ? "ai-widget__fab--open" : ""}`}
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-label={
                    isOpen
                        ? "Close AI chat assistant"
                        : "Open AI chat assistant"
                }
            >
                {isOpen ? (
                    <X size={22} strokeWidth={2.4} />
                ) : (
                    <>
                        <Sparkles size={20} strokeWidth={2.2} />
                        <span className="ai-widget__fab-label">Ask AI</span>
                    </>
                )}
            </button>
        </div>
    );
}
