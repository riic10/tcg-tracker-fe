import { useState } from 'react';
import './CardImage.css';

function CardImage({ url }: { url?: string }) {
  const [failedUrl, setFailedUrl] = useState<string>();

  if (!url || url === failedUrl) return <div className="card-img card-img-missing">No image</div>;
  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      className="card-img"
      onError={() => setFailedUrl(url)}
    />
  );
}

export default CardImage;
