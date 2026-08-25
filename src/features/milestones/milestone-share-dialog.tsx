import { Download, Link as LinkIcon, Share2 } from 'lucide-react';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  canvasToPngBlob,
  drawMilestoneShareCard,
  type MilestoneSharePayload,
} from './milestone-share';

type ShareNavigator = Navigator & {
  canShare?: (data?: ShareData) => boolean;
  share?: (data?: ShareData) => Promise<void>;
};

function isShareCancellation(error: unknown) {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

function canShareFile(shareNavigator: ShareNavigator | null, filename: string) {
  if (
    shareNavigator?.share === undefined ||
    shareNavigator.canShare === undefined ||
    typeof File === 'undefined'
  ) {
    return false;
  }

  try {
    return shareNavigator.canShare({
      files: [new File(['preview'], filename, { type: 'image/png' })],
    });
  } catch {
    return false;
  }
}

async function copyText(value: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  if (typeof document === 'undefined') throw new Error('Copy is not available here.');

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();

  try {
    if (!document.execCommand('copy')) throw new Error('Copy is not available here.');
  } finally {
    textarea.remove();
  }
}

export function MilestoneShareDialog({
  payload,
  open,
  onOpenChange,
  returnFocusRef,
}: {
  payload: MilestoneSharePayload;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'copying' | 'sharing' | 'downloading'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const shareNavigator = typeof navigator === 'undefined' ? null : (navigator as ShareNavigator);
  const supportsNativeShare = typeof shareNavigator?.share === 'function';
  const supportsFileShare = canShareFile(shareNavigator, payload.filename);
  const setCanvasRef = useCallback((element: HTMLCanvasElement | null) => {
    canvasRef.current = element;
    setCanvasElement(element);
  }, []);

  useEffect(() => {
    if (!open || canvasElement === null) return;

    try {
      drawMilestoneShareCard(canvasElement, payload);
      setRenderError(null);
    } catch (error) {
      setRenderError(error instanceof Error ? error.message : 'The image preview is unavailable.');
    }
  }, [canvasElement, open, payload]);

  function resetFeedback() {
    setFeedback(null);
    setRenderError(null);
    setStatus('idle');
  }

  async function getImageBlob() {
    if (canvasRef.current === null) throw new Error('The image preview is unavailable.');
    return canvasToPngBlob(canvasRef.current);
  }

  async function handleCopy() {
    setStatus('copying');
    setFeedback(null);

    try {
      await copyText(payload.summary);
      setFeedback('Summary copied.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Copy failed. Try again.');
    } finally {
      setStatus('idle');
    }
  }

  async function handleShare() {
    if (!shareNavigator?.share) return handleCopy();

    setStatus('sharing');
    setFeedback(null);

    try {
      if (supportsFileShare) {
        const blob = await getImageBlob();
        const file = new File([blob], payload.filename, { type: 'image/png' });
        await shareNavigator.share({
          title: `${payload.milestoneName} · ${payload.journeyName}`,
          text: payload.summary,
          files: [file],
        });
      } else {
        await shareNavigator.share({
          title: `${payload.milestoneName} · ${payload.journeyName}`,
          text: payload.summary,
        });
      }
      setFeedback('Ready to share.');
    } catch (error) {
      if (!isShareCancellation(error)) {
        setFeedback(error instanceof Error ? error.message : 'Sharing failed. Try another option.');
      }
    } finally {
      setStatus('idle');
    }
  }

  async function handleDownload() {
    setStatus('downloading');
    setFeedback(null);

    try {
      const blob = await getImageBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = payload.filename;
      anchor.click();
      URL.revokeObjectURL(url);
      setFeedback('Image downloaded.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Download failed. Try again.');
    } finally {
      setStatus('idle');
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) resetFeedback();
        onOpenChange(nextOpen);
        if (!nextOpen) {
          requestAnimationFrame(() => returnFocusRef?.current?.focus());
        }
      }}
    >
      <DialogContent className="max-h-[calc(100vh-2rem)] max-w-3xl overflow-y-auto sm:p-7">
        <DialogHeader>
          <DialogTitle>Share milestone</DialogTitle>
          <DialogDescription>
            Preview the card first. It includes only this Journey&apos;s milestone progress.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border bg-paper shadow-sm">
            <canvas
              ref={setCanvasRef}
              width={1200}
              height={630}
              className="block h-auto w-full"
              role="img"
              aria-label={`Preview of ${payload.milestoneName} milestone card for ${payload.journeyName}`}
              data-share-card
            />
          </div>
          {renderError ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-destructive text-sm">
              {renderError}
            </p>
          ) : null}
          <p className="mb-0 flex items-start gap-2 text-ink/60 text-xs leading-relaxed">
            <LinkIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            {payload.summary}
          </p>
          {feedback ? (
            <p className="mb-0 text-ink/70 text-sm" role="status" aria-live="polite">
              {feedback}
            </p>
          ) : null}
        </div>

        <DialogFooter className="sm:flex-wrap sm:justify-start">
          {supportsNativeShare ? (
            <Button type="button" onClick={handleShare} disabled={status !== 'idle'}>
              <Share2 aria-hidden="true" />
              {supportsFileShare ? 'Share image' : 'Share summary'}
            </Button>
          ) : (
            <Button type="button" onClick={handleCopy} disabled={status !== 'idle'}>
              <LinkIcon aria-hidden="true" />
              {status === 'copying' ? 'Copying…' : 'Copy summary'}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={handleDownload}
            disabled={status !== 'idle' || renderError !== null}
          >
            <Download aria-hidden="true" />
            {status === 'downloading' ? 'Preparing…' : 'Download image'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
