import LandingFooter from '../components/LandingFooter';
import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BadgeCheck, ChevronDown, ChevronLeft, ChevronRight, Home, SlidersHorizontal, Star } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ServiceCategoryIcon } from '../components/ServiceCategoryIcon';
import FavoriteButton from '../components/FavoriteButton';
import { useAuth } from '../contexts/AppContext';
import { ServiceCategoryEnum, type ServiceListing } from '../types';
import { catalogListings } from '../utils/serviceListings';
import { categoryLabel } from '../utils/serviceUtils';
import { reviewsPath } from '../utils/reviews';

const categories = Object.values(ServiceCategoryEnum);
const categoryPhotos: Partial<Record<ServiceCategoryEnum, string>> = {
  [ServiceCategoryEnum.Plumbing]: '/landing-plumbing.jpg',
  [ServiceCategoryEnum.HairStyling]: '/landing-hairstyling.jpg',
  [ServiceCategoryEnum.HouseCleaning]: '/landing-house-cleaning.jpg',
  [ServiceCategoryEnum.Electrical]: '/landing-electrical.jpg',
  [ServiceCategoryEnum.Gardening]: '/landing-gardening.jpg',
  [ServiceCategoryEnum.PetGrooming]: '/landing-pet-grooming.jpg',
  [ServiceCategoryEnum.PersonalTraining]: '/landing-personal-training.jpg',
};
const ratingOptions = [{ value: '', label: 'Any rating' }, { value: '4.5', label: '4.5+' }, { value: '4', label: '4+' }, { value: '3', label: '3+' }];

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase() || 'A';
}

function startingPrice(listing: ServiceListing) {
  return `R ${new Intl.NumberFormat('en-ZA', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(listing.priceCents / 100)}`;
}

function ServiceCard({ listing }: { listing: ServiceListing }) {
  const photo = listing.photos?.[0]?.id;
  const href = `/services/${encodeURIComponent(listing.id)}`;
  const verified = listing.verificationTier && listing.verificationTier !== 'Basic';
  const topRated = !verified && listing.reviewCount >= 5 && (listing.averageRating ?? 0) >= 4.5;
  return <article className="services-card">
    <div className="services-card__visual"><Link to={href} className="services-card__cover" aria-label={`View ${listing.title}`}>
      {photo ? <img src={`/api/services/photos/${encodeURIComponent(photo)}`} alt={`${listing.title} service`} loading="lazy" /> : <span className="services-card__placeholder"><ServiceCategoryIcon category={listing.category} /><span>{categoryLabel(listing.category)}</span></span>}
    </Link><div className="services-card__heart"><FavoriteButton kind="listings" id={listing.id} /></div></div>
    <div className="services-card__body">
      <div className="services-card__seller">
        <span className="services-card__avatar" aria-hidden="true">{initials(listing.providerName)}</span>
        <Link to={`/providers/${encodeURIComponent(listing.providerId)}`} className="services-card__name">{listing.providerName}</Link>
        {verified && <span className="services-card__badge"><BadgeCheck size={11} aria-hidden="true" />Verified</span>}
        {topRated && <span className="services-card__badge services-card__badge--top">Top rated</span>}
      </div>
      <Link to={href} className="services-card__title">{listing.title}</Link>
      {listing.description && <p className="services-card__description">{listing.description}</p>}
      <Link to={reviewsPath(listing.id)} className="services-card__rating">{listing.averageRating != null ? <><Star size={14} fill="currentColor" aria-hidden="true" /><strong>{listing.averageRating.toFixed(1)}</strong><span>({listing.reviewCount})</span></> : <span>No reviews yet</span>}</Link>
      <p className="services-card__price"><span>From</span> <strong>{startingPrice(listing)}</strong></p>
    </div>
  </article>;
}

export default function Services() {
  const { currentUser, isLoading } = useAuth();
  const [params, setParams] = useSearchParams();
  const scroller = useRef<HTMLDivElement>(null);
  const viewerKey = currentUser ? `${currentUser.id}:${currentUser.profile?.role ?? 'new'}` : 'guest';
  const { data, isPending, isError, error, refetch } = useQuery({ ...catalogListings(params, viewerKey), enabled: !isLoading });
  const rawCategory = params.get('category');
  const selectedCategory = categories.find(category => category === rawCategory);
  const sort = params.get('sort') ?? 'newest';
  const verified = params.get('verified') === 'true';
  const minRating = params.get('minRating') ?? '';
  const page = Number(params.get('page') ?? 1);
  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0;
  const listings = data?.listings ?? [];
  const filtersActive = Boolean(selectedCategory || verified || minRating || sort !== 'newest');

  function update(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value); else next.delete(name);
    next.delete('page');
    setParams(next);
  }

  function resetFilters() {
    const next = new URLSearchParams(params);
    for (const key of ['category', 'sort', 'minRating', 'verified', 'page']) next.delete(key);
    setParams(next);
  }

  function changePage(nextPage: number) {
    const next = new URLSearchParams(params);
    if (nextPage <= 1) next.delete('page'); else next.set('page', String(nextPage));
    setParams(next);
  }

  function scrollCategories(direction: number) {
    scroller.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });
  }

  return <><main className="services-page">
    <div className="services-shell">
      <nav className="services-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" aria-label="Home"><Home size={16} strokeWidth={1.8} aria-hidden="true" /></Link>
        <span className="services-breadcrumb__separator" aria-hidden="true">/</span>
        <Link to="/services">Services</Link>
        <span className="services-breadcrumb__separator" aria-hidden="true">/</span>
        <span>{selectedCategory ? categoryLabel(selectedCategory) : 'All services'}</span>
      </nav>

      <header className="services-head">
        <h1>{selectedCategory ? categoryLabel(selectedCategory) : 'Find an Atlas'}</h1>
        <p>Find the best local services for the job you need.</p>
      </header>

      <div className="services-categories-controls"><button type="button" className="services-cat-arrow" aria-label="Scroll categories left" onClick={() => scrollCategories(-1)}><ChevronLeft size={17} aria-hidden="true" /></button><button type="button" className="services-cat-arrow" aria-label="Scroll categories right" onClick={() => scrollCategories(1)}><ChevronRight size={17} aria-hidden="true" /></button></div>
      <div className="services-categories-wrap">
        <div className="services-categories" ref={scroller}>
          <button type="button" className={`services-cat${!selectedCategory ? ' is-active' : ''}`} onClick={() => update('category', '')}><span className="services-cat__icon"><img src="/landing-service-gallery.png" alt="" /></span>All services</button>
          {categories.map(category => <button key={category} type="button" className={`services-cat${selectedCategory === category ? ' is-active' : ''}`} onClick={() => update('category', category)}><span className="services-cat__icon">{categoryPhotos[category] ? <img src={categoryPhotos[category]} alt="" /> : <ServiceCategoryIcon category={category} />}</span>{categoryLabel(category)}</button>)}
        </div>
      </div>

      <div className="services-toolbar">
        <button type="button" className={`services-pill${!filtersActive ? ' is-active' : ''}`} onClick={resetFilters}><SlidersHorizontal size={15} aria-hidden="true" />All</button>
        <label className="services-pill services-pill--select">Budget<select value={sort === 'price_asc' || sort === 'price_desc' ? sort : ''} onChange={event => update('sort', event.target.value)}><option value="">Any budget</option><option value="price_asc">Lowest price</option><option value="price_desc">Highest price</option></select><ChevronDown size={14} aria-hidden="true" /></label>
        <label className="services-pill services-pill--select">Rating<select value={minRating} onChange={event => update('minRating', event.target.value)}>{ratingOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={14} aria-hidden="true" /></label>
        <span className="services-toolbar__divider" aria-hidden="true" />
        <button type="button" className={`services-pill${verified ? ' is-active' : ''}`} onClick={() => update('verified', verified ? '' : 'true')}>Verified talent</button>
        <button type="button" className={`services-pill${sort === 'rating' ? ' is-active' : ''}`} onClick={() => update('sort', sort === 'rating' ? '' : 'rating')}>Top rated</button>
      </div>

      <div className="services-results-head">
        <span>{data ? `${data.total.toLocaleString()} ${data.total === 1 ? 'result' : 'results'}` : 'Loading results…'}</span>
        <label className="services-sort">Sort by:<select value={['newest', 'rating', 'price_asc', 'price_desc'].includes(sort) ? sort : 'newest'} onChange={event => update('sort', event.target.value)}><option value="newest">Best match</option><option value="rating">Top rated</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select><ChevronDown size={14} aria-hidden="true" /></label>
      </div>

      {isPending && <div className="services-grid" aria-hidden="true">{Array.from({ length: 8 }).map((_, index) => <div className="services-card services-card--skeleton" key={index}><span className="services-card__cover" /><span className="services-card__line" /><span className="services-card__line services-card__line--short" /></div>)}</div>}
      {isError && <div className="services-state" role="alert"><p>{error.message}</p><button type="button" onClick={() => refetch()}>Try again</button></div>}
      {!isPending && !isError && listings.length === 0 && <div className="services-state"><p>No services match your search.</p><button type="button" onClick={resetFilters}>Clear filters</button></div>}
      {listings.length > 0 && <div className="services-grid">{listings.map(listing => <ServiceCard key={listing.id} listing={listing} />)}</div>}
      {totalPages > 1 && <nav className="services-pagination" aria-label="Search result pages"><button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" disabled={page >= totalPages} onClick={() => changePage(page + 1)}>Next <ArrowRight size={14} aria-hidden="true" /></button></nav>}
    </div>
  </main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>;
}
