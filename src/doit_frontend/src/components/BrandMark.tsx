export default function BrandMark({ size = 'default' }: { size?: 'default' | 'small' | 'large' }) {
  return <span className={`brand-mark brand-mark--${size}`} aria-hidden="true"><img className="brand-mark__image" src="/serviceconnect-navy-mark.png" alt="" /></span>;
}
