import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import ServiceListingCard from '../components/ServiceListingCard';
import LandingFooter from '../components/LandingFooter';
import { useAuth } from '../contexts/AppContext';
import { clientDiscovery } from '../utils/discovery';

export default function Favourites() {
  const { currentUser } = useAuth();
  const discovery = useQuery(clientDiscovery(currentUser?.id ?? '', true));
  return <><main className="client-favourites"><div className="client-favourites__inner"><h1>Your favourites</h1><p>Your saved Atlases and services.</p>{discovery.isPending && <p role="status">Loading favourites…</p>}{discovery.isError && <p role="alert">Could not load your favourites. <button type="button" onClick={() => discovery.refetch()}>Try again</button></p>}{discovery.data && <>{!discovery.data.favoriteProviders.length && !discovery.data.favorites.length && <div className="client-favourites__empty"><h2>No favourites yet</h2><p>Save an Atlas or service to find them here later.</p><Link to="/services">Explore services</Link></div>}{discovery.data.favoriteProviders.length > 0 && <div className="client-favourites__providers">{discovery.data.favoriteProviders.map(provider => <Link key={provider.id} to={`/providers/${encodeURIComponent(provider.id)}`}>{provider.name} · {provider.location}{provider.verificationTier !== 'Basic' && ' · Verified'}</Link>)}</div>}<div className="client-favourites__grid">{discovery.data.favorites.map(item => <ServiceListingCard key={item.id} listing={item} bookable />)}</div></>}</div></main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>;
}
