export default function GlassCard({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`glass-card ${hover ? 'genre-card-hover transition-all duration-500' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
