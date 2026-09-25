import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Undo, 
  Redo, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Quote, 
  Code, 
  Link as LinkIcon
} from 'lucide-react';
import DOMPurify from 'dompurify';
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';

// Debounce function
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// UI Components
const ToolbarButton = memo((props) => {
  const { 
    icon: Icon, 
    title, 
    onClick, 
    disabled = false, 
    isActive = false,
    className = ''
  } = props;
  
  return (
    <button
      type="button"
      className={`p-2 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
        isActive 
          ? 'bg-brand-blue-500/20 text-brand-blue-500 font-bold' 
          : 'text-text-secondary hover:text-text-primary hover:bg-bg-card'
      } ${className}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
    >
      <Icon size={16} />
    </button>
  );
});
ToolbarButton.displayName = 'ToolbarButton';

const LinkModal = ({ isOpen, onClose, onInsert }) => {
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  useEffect(() => {
    if (isOpen) {
      const selection = window.getSelection().toString().trim();
      setText(selection);
    }
  }, [isOpen]);

  const handleInsert = () => {
    if (url.trim()) {
      onInsert(url.trim(), text.trim() || url.trim());
      setUrl('');
      setText('');
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleInsert();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <ModalHeader>
        <ModalTitle>Insert Web Link</ModalTitle>
      </ModalHeader>
      <ModalBody className="space-y-4">
        <div>
          <label htmlFor="link-url" className="block text-xs font-semibold text-text-muted mb-1">
            URL Destination
          </label>
          <input
            id="link-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://example.com"
            autoFocus
            className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border-subtle focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500 text-sm text-text-primary outline-hidden"
          />
        </div>
        <div>
          <label htmlFor="link-text" className="block text-xs font-semibold text-text-muted mb-1">
            Link Anchor Text (optional)
          </label>
          <input
            id="link-text"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Text to display"
            className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border-subtle focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500 text-sm text-text-primary outline-hidden"
          />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" onClick={handleInsert} disabled={!url.trim()}>
          Insert Link
        </Button>
      </ModalFooter>
    </Modal>
  );
};

// Main BlogEditor Component
const BlogEditor = ({ 
  value = '', 
  onChange = () => {}, 
  placeholder = "Start writing your amazing blog post here...", 
  disabled = false,
  className = '',
  maxLength,
  minHeight = 400
}) => {
  const editorRef = useRef(null);
  const [history, setHistory] = useState(['']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [activeFormats, setActiveFormats] = useState({});
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  const sanitizeHTML = useCallback((html) => {
    if (!html || typeof html !== 'string') return '';
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'br', 'div', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      ALLOWED_ATTR: ['href', 'target', 'rel', 'style'],
    });
  }, []);

  const stripHTML = useCallback((html) => {
    if (!html) return '';
    const temp = document.createElement('div');
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || '';
  }, []);

  const isContentEmpty = useCallback((content) => !content || stripHTML(content).trim() === '', [stripHTML]);

  const updateCounts = useCallback((content) => {
    const text = stripHTML(content);
    setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0);
    setCharCount(text.length);
  }, [stripHTML]);

  const saveToHistory = useCallback((content) => {
    setHistory(prevHistory => {
      const newHistory = prevHistory.slice(0, historyIndex + 1);
      if (newHistory[newHistory.length - 1] === content) return prevHistory;
      newHistory.push(content);
      if (newHistory.length > 50) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex(prevIndex => Math.min(prevIndex + 1, 49));
  }, [historyIndex]);

  const debouncedOnChange = useMemo(() => {
    return debounce((content) => {
      onChange(content);
      saveToHistory(content);
    }, 300);
  }, [onChange, saveToHistory]);

  const updateActiveFormats = useCallback(() => {
    if (!editorRef.current) return;
    const formats = {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      insertUnorderedList: document.queryCommandState('insertUnorderedList'),
      insertOrderedList: document.queryCommandState('insertOrderedList'),
      justifyLeft: document.queryCommandState('justifyLeft'),
      justifyCenter: document.queryCommandState('justifyCenter'),
      justifyRight: document.queryCommandState('justifyRight'),
    };
    setActiveFormats(formats);
  }, []);

  const executeCommand = useCallback((command, val = null) => {
    if (disabled || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, val);
    const content = editorRef.current.innerHTML;
    updateCounts(content);
    debouncedOnChange(content);
    updateActiveFormats();
  }, [disabled, debouncedOnChange, updateCounts, updateActiveFormats]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
    updateCounts(content);
    debouncedOnChange(content);
  }, [debouncedOnChange, updateCounts]);

  // Sync initial and external value updates
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      if (isContentEmpty(value) && isContentEmpty(editorRef.current.innerHTML)) {
        return;
      }
      editorRef.current.innerHTML = sanitizeHTML(value);
      updateCounts(value);
    }
  }, [value, sanitizeHTML, isContentEmpty, updateCounts]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const prevContent = history[newIndex];
      if (editorRef.current) {
        editorRef.current.innerHTML = prevContent;
        onChange(prevContent);
        updateCounts(prevContent);
      }
    }
  }, [history, historyIndex, onChange, updateCounts]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const nextContent = history[newIndex];
      if (editorRef.current) {
        editorRef.current.innerHTML = nextContent;
        onChange(nextContent);
        updateCounts(nextContent);
      }
    }
  }, [history, historyIndex, onChange, updateCounts]);

  const handleInsertLink = (url, linkText) => {
    if (editorRef.current) {
      editorRef.current.focus();
      const linkHtml = `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-brand-blue-500 underline">${linkText}</a>`;
      document.execCommand('insertHTML', false, linkHtml);
      const content = editorRef.current.innerHTML;
      updateCounts(content);
      debouncedOnChange(content);
    }
  };

  return (
    <div className={`rounded-2xl border border-border-subtle bg-bg-card shadow-xs overflow-hidden transition-all focus-within:border-brand-blue-500 focus-within:ring-2 focus-within:ring-brand-blue-500/20 ${className}`}>
      {/* Link Insertion Modal */}
      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onInsert={handleInsertLink}
      />

      {/* Toolbar */}
      <div className="p-2.5 bg-bg-surface border-b border-border-subtle flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 flex-wrap">
          <ToolbarButton
            icon={Bold}
            title="Bold (Ctrl+B)"
            onClick={() => executeCommand('bold')}
            isActive={activeFormats.bold}
            disabled={disabled}
          />
          <ToolbarButton
            icon={Italic}
            title="Italic (Ctrl+I)"
            onClick={() => executeCommand('italic')}
            isActive={activeFormats.italic}
            disabled={disabled}
          />
          <ToolbarButton
            icon={Underline}
            title="Underline (Ctrl+U)"
            onClick={() => executeCommand('underline')}
            isActive={activeFormats.underline}
            disabled={disabled}
          />

          <div className="w-px h-5 bg-border-subtle mx-1" />

          <ToolbarButton
            icon={List}
            title="Bullet List"
            onClick={() => executeCommand('insertUnorderedList')}
            isActive={activeFormats.insertUnorderedList}
            disabled={disabled}
          />
          <ToolbarButton
            icon={ListOrdered}
            title="Numbered List"
            onClick={() => executeCommand('insertOrderedList')}
            isActive={activeFormats.insertOrderedList}
            disabled={disabled}
          />

          <div className="w-px h-5 bg-border-subtle mx-1" />

          <ToolbarButton
            icon={AlignLeft}
            title="Align Left"
            onClick={() => executeCommand('justifyLeft')}
            isActive={activeFormats.justifyLeft}
            disabled={disabled}
          />
          <ToolbarButton
            icon={AlignCenter}
            title="Align Center"
            onClick={() => executeCommand('justifyCenter')}
            isActive={activeFormats.justifyCenter}
            disabled={disabled}
          />
          <ToolbarButton
            icon={AlignRight}
            title="Align Right"
            onClick={() => executeCommand('justifyRight')}
            isActive={activeFormats.justifyRight}
            disabled={disabled}
          />

          <div className="w-px h-5 bg-border-subtle mx-1" />

          <ToolbarButton
            icon={Quote}
            title="Blockquote"
            onClick={() => executeCommand('formatBlock', 'blockquote')}
            disabled={disabled}
          />
          <ToolbarButton
            icon={Code}
            title="Code Block"
            onClick={() => executeCommand('formatBlock', 'pre')}
            disabled={disabled}
          />
          <ToolbarButton
            icon={LinkIcon}
            title="Insert Link"
            onClick={() => setIsLinkModalOpen(true)}
            disabled={disabled}
          />
        </div>

        <div className="flex items-center gap-1">
          <ToolbarButton
            icon={Undo}
            title="Undo (Ctrl+Z)"
            onClick={handleUndo}
            disabled={disabled || historyIndex <= 0}
          />
          <ToolbarButton
            icon={Redo}
            title="Redo (Ctrl+Y)"
            onClick={handleRedo}
            disabled={disabled || historyIndex >= history.length - 1}
          />
        </div>
      </div>

      {/* Editor Content Area */}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleInput}
        onKeyUp={updateActiveFormats}
        onMouseUp={updateActiveFormats}
        data-placeholder={placeholder}
        style={{ minHeight: `${minHeight}px` }}
        className="p-5 sm:p-7 outline-hidden text-text-primary text-base sm:text-lg leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-text-muted empty:before:pointer-events-none"
      />

      {/* Status Bar */}
      <div className="px-5 py-2.5 bg-bg-surface border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
        <div className="flex items-center gap-4">
          <span>Words: <strong className="text-text-primary font-semibold">{wordCount}</strong></span>
          <span>Characters: <strong className="text-text-primary font-semibold">{charCount}</strong></span>
        </div>
        {maxLength && (
          <span className={charCount > maxLength ? 'text-rose-500 font-bold' : ''}>
            Limit: {charCount}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
};

export default BlogEditor;