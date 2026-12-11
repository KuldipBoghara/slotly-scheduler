import { Button, Card, CardHeader, Input } from 'corbel';
import { Check, Copy, ExternalLink, Link2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/lib/errors';
import { useGenerateBookingLinkMutation } from '../availabilityApi';

const toBookingUrl = (slug: string) => `${window.location.origin}/book/${slug}`;

export function BookingLinkCard() {
  const [generateLink, { isLoading }] = useGenerateBookingLinkMutation();
  const [url, setUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    try {
      const link = await generateLink().unwrap();
      setUrl(toBookingUrl(link.slug));
      setCopied(false);
      toast.success('Booking link generated.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleCopy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link copied.');
    } catch {
      toast.error('Could not copy. Select the link and copy it manually.');
    }
  };

  return (
    <Card>
      <CardHeader
        title="Booking link"
        description="Share a link so people can book 30-minute slots in your availability."
        action={
          <Button onClick={handleGenerate} loading={isLoading} startIcon={<Link2 size={16} />}>
            Generate link
          </Button>
        }
      />
      {url && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            aria-label="Booking link"
            value={url}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
            classNames={{ root: 'flex-1' }}
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCopy} startIcon={copied ? <Check size={16} /> : <Copy size={16} />}>
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button
              variant="ghost"
              onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
              startIcon={<ExternalLink size={16} />}
            >
              Open
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
