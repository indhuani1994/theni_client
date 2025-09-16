import { useState, useEffect, useCallback } from 'react';
import './strap.css';

const Strap = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch images from API
  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:4000/api/ads');
        if (!response.ok) throw new Error('Failed to fetch images');

        const data = await response.json();

        // Filter strap ads and map to image objects
        const strapImages = data
          .filter(ad => ad.category === 'strap' && ad.strap?.image)
          .map(ad => ({
            url: `http://localhost:4000/${ad.strap.image}`,
            title: ad.strap.title || '',
            description: ad.strap.description || ''
          }));

        setImages(strapImages);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching images:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, []);

  // Auto-play
  useEffect(() => {
    let intervalId;
    if (isPlaying && images.length > 0) {
      intervalId = setInterval(() => {
        setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
      }, 4000);
    }
    return () => clearInterval(intervalId);
  }, [isPlaying, images.length]);

  const goToSlide = useCallback(index => setCurrentIndex(index), []);
  const goToPrevSlide = useCallback(() => setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1)), [images.length]);
  const goToNextSlide = useCallback(() => setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1)), [images.length]);
  const togglePlayPause = useCallback(() => setIsPlaying(prev => !prev), []);

  if (loading) return <p>Loading strap images...</p>;
  if (error) return <p>Error: {error}</p>;
  if (images.length === 0) return <p>No strap images available</p>;

  return (
    <div className="hero-carousel">
      <div className="carousel-container">
        <div className="carousel-track" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
          {images.map((image, index) => (
            <div key={index} className="carousel-slide">
              <img src={image.url} alt={image.title || `Slide ${index + 1}`} className="slide-image" />
              {(image.title || image.description) && (
                <div className="slide-content">
                  {image.title && <h3>{image.title}</h3>}
                  {image.description && <p>{image.description}</p>}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Navigation */}
        <button className="carousel-control prev" onClick={goToPrevSlide}>‹</button>
        <button className="carousel-control next" onClick={goToNextSlide}>›</button>
        <button className="play-pause-btn" onClick={togglePlayPause}>{isPlaying ? '❚❚' : '▶'}</button>

        {/* Indicators */}
        <div className="carousel-indicators">
          {images.map((_, index) => (
            <button
              key={index}
              className={`indicator ${index === currentIndex ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Strap;
