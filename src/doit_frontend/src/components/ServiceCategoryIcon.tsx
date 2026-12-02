import { ServiceCategoryEnum } from '../types';

export function ServiceCategoryIcon({ category }: { category: ServiceCategoryEnum }) {
  const drawings = {
    [ServiceCategoryEnum.Plumbing]: <><path d="M8 40h30M12 40v-7h22v7M15 33v-9c0-5 4-8 9-8h5v-4h5v10h-5v-3h-5c-3 0-5 2-5 5v9M27 12h10M32 7v5M28 7h8M35 25c0 2-2 3-2 5a2 2 0 0 0 4 0c0-2-2-3-2-5Z"/><path d="M12 37h22M9 43h28"/></>,
    [ServiceCategoryEnum.HairStyling]: <><path d="M11 9c0 9 3 15 7 19M16 8c0 8 2 13 5 17M21 8c0 6 1 10 3 13M10 40l19-19M17 40l19-19M28 21l8-9M29 16l7 5"/><circle cx="12" cy="39" r="4"/><circle cx="20" cy="39" r="4"/><circle cx="28" cy="21" r="1"/></>,
    [ServiceCategoryEnum.HouseCleaning]: <><path d="M11 40h25M14 38l5-15h13l4 15M21 23v-5h9v5M22 18l2-6h5l2 6M22 12v-2h8v2M17 30h16M19 34h12"/><path d="M9 9v6M6 12h6M36 10v6M33 13h6M38 20v4M36 22h4"/><circle cx="25" cy="27" r="1"/></>,
    [ServiceCategoryEnum.Electrical]: <><path d="M14 8h20v15a10 10 0 0 1-8 10v7h5M19 8v8M29 8v8M14 16h20M18 23a6 6 0 0 0 12 0M10 40h25M22 40v3h12"/><path d="m26 18-4 6h4l-2 5 6-7h-4l2-4"/></>,
    [ServiceCategoryEnum.Gardening]: <><path d="M12 27h24l-3 14H15l-3-14ZM10 24h28v3H10zM24 24V10M24 19c-6 0-9-3-9-8 5 0 9 2 9 8ZM24 16c0-5 3-8 9-8 0 5-3 8-9 8ZM18 35h12M17 38h14"/></>,
    [ServiceCategoryEnum.PetGrooming]: <><path d="M12 40h24M14 40V29h20v11M18 29v-6h12v6M20 23l-3-5 4-3 3 4 3-4 4 3-3 5M22 26h4M19 34h10"/><circle cx="18" cy="10" r="2"/><circle cx="25" cy="8" r="2"/><circle cx="32" cy="10" r="2"/><path d="M22 13c-2 1-3 3-2 4 1 1 2 0 4 0s3 1 4 0c1-1 0-3-2-4a3 3 0 0 0-4 0Z"/></>,
    [ServiceCategoryEnum.Tutoring]: <><path d="M6 15h22v18H6zM28 21h7l6 6v6H28zM28 27h12M9 19h15M9 23h9M9 27h12M32 21v6M6 33h4M17 33h15M39 33h3"/><circle cx="14" cy="34" r="4"/><circle cx="36" cy="34" r="4"/><circle cx="14" cy="34" r="1"/><circle cx="36" cy="34" r="1"/></>,
    [ServiceCategoryEnum.Construction]: <><path d="M9 10h27v10H9zM12 13h21v4H12zM12 20v5c0 2 2 3 4 3h11v3M27 31h4v11h-4zM29 31v-3M14 11v8M20 11v8M26 11v8M32 11v8"/><path d="M8 9v12M37 9v12M25 42h8"/></>,
    [ServiceCategoryEnum.PersonalTraining]: <><path d="M8 19h4v10H8zM12 16h4v16h-4zM16 20h16v8H16zM32 16h4v16h-4zM36 19h4v10h-4zM5 22h3v4H5zM40 22h3v4h-3zM18 23h12M18 26h12M10 21v6M38 21v6"/></>,
    [ServiceCategoryEnum.Other]: <><path d="M14 11h20v29H14zM17 11V7h14v4M17 40v3h14v-3M14 18h20M14 34h20M17 16l5-5M18 23l7-5M18 29l14-10M20 34l12-9M26 34l6-4M18 40v-6M30 40v-6"/><path d="M12 7h24M12 43h24"/></>,
  };
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{drawings[category]}</svg>;
}
