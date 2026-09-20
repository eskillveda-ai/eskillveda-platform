// src/components/AI_Enhancer_btn.jsx
import React, { useState } from "react";
import { Sparkles, Cpu } from "lucide-react";
import toast from "react-hot-toast";
import { enhanceBulletsWithAI, generateSummaryWithAI } from "../../../../../services/resumeAiService";
import { RESUME_API_BASE } from "../../../../../services/api";

const formatAsBulletPoints = (pointsArray) => {
  if (!Array.isArray(pointsArray) || pointsArray.length === 0) return '';
  const listItems = pointsArray
    .map(point => String(point).trim()) 
    .filter(point => point.length > 0)
    .map(point => `<li>${point}</li>`)
    .join('');

  return `<ul>${listItems}</ul>`;
};

const AI_Enhancer_btn = ({ 
  inputText, 
  onEnhance, 
  type = "project", 
  formData = null, 
  isFormComplete = null,
  className = "" 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [aiEngine, setAiEngine] = useState("Gemini 3.6");

  const onClickHandler = async () => {
    if (isLoading) return;

    if (type === "summary") {
      if (!isFormComplete || !isFormComplete()) {
        toast.error("Please fill in basic personal & skill details first...");
        return;
      }
    } else {
      if (!inputText || !inputText.trim()) {
        toast.error("Please enter some bullet text or draft points to enhance.");
        return;
      }
    }

    setIsLoading(true);
    const toastId = toast.loading("Gemini 3.6 AI Enhancing...");

    try {
      if (type === "summary") {
        const result = await generateSummaryWithAI(formData, formData?.targetRole);
        setAiEngine(result.model || "Gemini 3.6");
        if (onEnhance && result.summary) {
          onEnhance(result.summary);
          toast.success(`Summary enhanced via ${result.model || "Gemini 3.6"}!`, { id: toastId });
          return;
        }
      } else {
        const result = await enhanceBulletsWithAI(inputText, type);
        setAiEngine(result.model || "Gemini 3.6");
        if (onEnhance && result.bullets && result.bullets.length > 0) {
          const htmlBullets = formatAsBulletPoints(result.bullets);
          onEnhance(htmlBullets);
          toast.success(`Enhanced with STAR bullets via ${result.model || "Gemini 3.6"}!`, { id: toastId });
          return;
        }
      }
      
      // Secondary fallback to backend microservice if direct call fails
      const apiBase = RESUME_API_BASE || "http://127.0.0.1:8000";
      const API_URL =
        type === "experience" ? `${apiBase}/experience` :
        type === "project" ? `${apiBase}/project` :
        `${apiBase}/summary`;

      const requestBody = type === "summary" && formData
        ? { resumeData: formData }
        : { description: inputText };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const data = await response.json();
        const enhancedText =
          type === "experience"
            ? data.enhanced_work_experience
            : type === "summary"
            ? data.professional_summary
            : data.enhanced_description;

        if (enhancedText) {
          const finalOutput = (type === "project" || type === "experience") && Array.isArray(enhancedText)
            ? formatAsBulletPoints(enhancedText)
            : enhancedText;
          if (onEnhance) onEnhance(finalOutput);
          toast.success("Enhanced via Resume AI Server!", { id: toastId });
          return;
        }
      }
      throw new Error("Could not enhance content.");
    } catch (error) {
      console.error("Failed to enhance text:", error);
      toast.error(`Enhancement notice: ${error.message}`, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={onClickHandler}
      disabled={isLoading || (isFormComplete && !isFormComplete())}
      className={`toolbar-btn ai-enhance-btn ${className} ${
        (isLoading || (isFormComplete && !isFormComplete())) ? 'disabled' : ''
      }`}
      title={isLoading ? "Optimizing with Gemini 3.6..." : `AI Enhance (${aiEngine})`}
      aria-label={isLoading ? "Optimizing with Gemini 3.6..." : "AI Enhance"}
    >
      <Sparkles size={16} className={isLoading ? "animate-spin" : ""} />
      <span className="ai-btn-text">
        {isLoading ? "Enhancing..." : "Gemini 3.6 AI"}
      </span>
    </button>
  );
};

export default AI_Enhancer_btn;