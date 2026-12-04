import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ServiceCategoryEnum, type ServiceListing } from '../types';
import { categoryLabel } from '../utils/serviceUtils';
import { reviewsPath } from '../utils/reviews';
import { ServiceCategoryIcon } from './ServiceCategoryIcon';
import FavoriteButton from './FavoriteButton';

const categories = [ServiceCategoryEnum.Plumbing, ServiceCategoryEnum.HairStyling, ServiceCategoryEnum.HouseCleaning];
const categoryPhotos: Record<string, string> = {
  [ServiceCategoryEnum.Plumbing]: '/landing-plumbing.jpg',
  [ServiceCategoryEnum.HairStyling]: '/landing-hairstyling.jpg',
  [ServiceCategoryEnum.HouseCleaning]: '/landing-house-cleaning.jpg',
};
export default function PopularServices({ items }: { items: ServiceListing[] }) {
  const [category, setCategory] = useState<ServiceCategoryEnum | 'all'>('all');
  const rail = useRef<HTMLDivElement>(null);
  const visible = category === 'all' ? items : items.filter(item => item.category === category);
  return <section className="client-popular"><div className="client-popular__heading"><div><h2>Explore popular services on <span className="client-popular__brand">ATLASVELD</span></h2></div><div className="client-popular__controls"><Link to="/services">Show all</Link><button type="button" aria-label="Scroll services left" onClick={() => rail.current?.scrollBy({ left: -300, behavior: 'smooth' })}><ChevronLeft size={18} /></button><button type="button" aria-label="Scroll services right" onClick={() => rail.current?.scrollBy({ left: 300, behavior: 'smooth' })}><ChevronRight size={18} /></button></div></div><div className="client-popular__layout"><div className="client-popular__categories" aria-label="Filter popular services"><button type="button" className={category === 'all' ? 'is-active' : ''} aria-pressed={category === 'all'} onClick={() => setCategory('all')}><Star size={20} aria-hidden="true" /> All services</button>{categories.map(item => <button type="button" key={item} className={category === item ? 'is-active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}><img className="client-popular__category-photo" src={categoryPhotos[item]} alt="" />{categoryLabel(item)}</button>)}</div><div ref={rail} className="client-popular__rail">{visible.length ? visible.map(item => <article className="client-popular__card" key={item.id}><div className="client-popular__image"><Link to={`/services/${encodeURIComponent(item.id)}`} aria-label={`View ${item.title}`}>{item.photos?.[0] ? <img src={`/api/services/photos/${encodeURIComponent(item.photos[0].id)}`} alt="" loading="lazy" /> : <span className="client-popular__placeholder"><ServiceCategoryIcon category={item.category} /></span>}</Link><div className="client-popular__favourite"><FavoriteButton kind="listings" id={item.id} /></div></div><p className="client-popular__provider"><span aria-hidden="true">{(item.providerName || 'A').trim().charAt(0).toUpperCase()}</span>{item.providerName}</p><Link className="client-popular__title" to={`/services/${encodeURIComponent(item.id)}`}>{item.title}</Link>{item.description && <p className="client-popular__description">{item.description}</p>}<Link className="client-popular__rating" to={reviewsPath(item.id)}>{item.averageRating != null ? <>★ {item.averageRating.toFixed(1)} <span>({item.reviewCount} {item.reviewCount === 1 ? 'review' : 'reviews'})</span></> : <span>No reviews yet</span>}</Link><strong className="client-popular__price">From R {new Intl.NumberFormat('en-ZA', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(item.priceCents / 100)}</strong></article>) : <div className="client-popular__empty"><p>{category === 'all' ? 'Popular services will appear here as local clients request them.' : `No popular ${categoryLabel(category).toLowerCase()} services yet.`}</p><Link to={category === 'all' ? '/services' : `/services?${new URLSearchParams({ category })}`}>Browse services <ChevronRight size={15} aria-hidden="true" /></Link></div>}</div></div></section>;
}
