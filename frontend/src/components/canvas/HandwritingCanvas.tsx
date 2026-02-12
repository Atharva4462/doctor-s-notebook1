import { useEffect, useRef, useState, useCallback } from 'react';
import { Canvas, PencilBrush } from 'fabric';
import { Button } from '@/components/ui/button';
import {
  Pen, Eraser, Undo2, Redo2, Trash2, Plus, ZoomIn, ZoomOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CanvasPageData {
  id: string;
  json: string;
}

interface HandwritingCanvasProps {
  pages: CanvasPageData[];
  onPagesChange: (pages: CanvasPageData[]) => void;
}

const HandwritingCanvas = ({ pages, onPagesChange }: HandwritingCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [zoom, setZoom] = useState(1);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const savingRef = useRef(false);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new Canvas(canvasRef.current, {
      isDrawingMode: true,
      width: 800,
      height: 1000,
      backgroundColor: '#ffffff',
    });

    const brush = new PencilBrush(canvas);
    brush.color = '#1a1a2e';
    brush.width = 2;
    canvas.freeDrawingBrush = brush;

    fabricRef.current = canvas;

    // Load existing page data
    if (pages.length > 0 && pages[0]?.json) {
      canvas.loadFromJSON(JSON.parse(pages[0].json)).then(() => {
        canvas.renderAll();
        saveHistory();
      });
    } else {
      saveHistory();
    }

    canvas.on('path:created', () => {
      saveHistory();
      autoSave();
    });

    return () => {
      canvas.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const json = JSON.stringify(canvas.toJSON());
    setHistory((h) => {
      const newH = h.slice(0, historyIdx + 1);
      newH.push(json);
      return newH;
    });
    setHistoryIdx((i) => i + 1);
  }, [historyIdx]);

  const autoSave = useCallback(() => {
    if (savingRef.current) return;
    savingRef.current = true;
    setTimeout(() => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const json = JSON.stringify(canvas.toJSON());
      const newPages = [...pages];
      if (!newPages[currentPage]) {
        newPages[currentPage] = { id: `page-${currentPage}`, json: '' };
      }
      newPages[currentPage] = { ...newPages[currentPage], json };
      onPagesChange(newPages);
      savingRef.current = false;
    }, 500);
  }, [pages, currentPage, onPagesChange]);

  const switchPage = useCallback(
    (idx: number) => {
      const canvas = fabricRef.current;
      if (!canvas) return;

      // Save current page
      const json = JSON.stringify(canvas.toJSON());
      const newPages = [...pages];
      if (!newPages[currentPage]) {
        newPages[currentPage] = { id: `page-${currentPage}`, json: '' };
      }
      newPages[currentPage] = { ...newPages[currentPage], json };

      // Load target page
      setCurrentPage(idx);
      if (newPages[idx]?.json) {
        canvas.loadFromJSON(JSON.parse(newPages[idx].json)).then(() => {
          canvas.renderAll();
        });
      } else {
        canvas.clear();
        canvas.backgroundColor = '#ffffff';
        canvas.renderAll();
      }

      onPagesChange(newPages);
    },
    [pages, currentPage, onPagesChange]
  );

  const addPage = () => {
    const newPages = [...pages, { id: `page-${pages.length}`, json: '' }];
    onPagesChange(newPages);
    switchPage(newPages.length - 1);
  };

  const undo = () => {
    if (historyIdx <= 0) return;
    const newIdx = historyIdx - 1;
    setHistoryIdx(newIdx);
    const canvas = fabricRef.current;
    if (canvas && history[newIdx]) {
      canvas.loadFromJSON(JSON.parse(history[newIdx])).then(() => {
        canvas.renderAll();
        autoSave();
      });
    }
  };

  const redo = () => {
    if (historyIdx >= history.length - 1) return;
    const newIdx = historyIdx + 1;
    setHistoryIdx(newIdx);
    const canvas = fabricRef.current;
    if (canvas && history[newIdx]) {
      canvas.loadFromJSON(JSON.parse(history[newIdx])).then(() => {
        canvas.renderAll();
        autoSave();
      });
    }
  };

  const clearCanvas = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.clear();
    canvas.backgroundColor = '#ffffff';
    canvas.renderAll();
    saveHistory();
    autoSave();
  };

  const setToolMode = (t: 'pen' | 'eraser') => {
    setTool(t);
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.isDrawingMode = true;
    if (canvas.freeDrawingBrush) {
      if (t === 'eraser') {
        canvas.freeDrawingBrush.color = '#ffffff';
        canvas.freeDrawingBrush.width = 20;
      } else {
        canvas.freeDrawingBrush.color = '#1a1a2e';
        canvas.freeDrawingBrush.width = 2;
      }
    }
  };

  const handleZoom = (dir: 'in' | 'out') => {
    const newZoom = dir === 'in' ? Math.min(zoom + 0.25, 3) : Math.max(zoom - 0.25, 0.5);
    setZoom(newZoom);
    const canvas = fabricRef.current;
    if (canvas) {
      canvas.setZoom(newZoom);
      canvas.setDimensions({ width: 800 * newZoom, height: 1000 * newZoom });
      canvas.renderAll();
    }
  };

  const totalPages = Math.max(pages.length, 1);

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-card p-2">
        <Button
          variant={tool === 'pen' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setToolMode('pen')}
        >
          <Pen className="mr-1 h-4 w-4" />
          Pen
        </Button>
        <Button
          variant={tool === 'eraser' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setToolMode('eraser')}
        >
          <Eraser className="mr-1 h-4 w-4" />
          Eraser
        </Button>
        <div className="mx-1 h-6 w-px bg-border" />
        <Button variant="ghost" size="icon" onClick={undo} disabled={historyIdx <= 0}>
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={historyIdx >= history.length - 1}>
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={clearCanvas}>
          <Trash2 className="h-4 w-4" />
        </Button>
        <div className="mx-1 h-6 w-px bg-border" />
        <Button variant="ghost" size="icon" onClick={() => handleZoom('out')}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="min-w-[3rem] text-center text-xs text-muted-foreground">{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="icon" onClick={() => handleZoom('in')}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <div className="ml-auto flex items-center gap-1">
          {Array.from({ length: totalPages }).map((_, i) => (
            <Button
              key={i}
              variant={currentPage === i ? 'default' : 'outline'}
              size="sm"
              className="h-7 w-7 p-0 text-xs"
              onClick={() => switchPage(i)}
            >
              {i + 1}
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={addPage}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="flex-1 overflow-auto bg-muted p-4">
        <div className="mx-auto shadow-lg" style={{ width: 800 * zoom, height: 1000 * zoom }}>
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
};

export default HandwritingCanvas;
