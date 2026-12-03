const Logo = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/Lina's Mr & Mrs Gifts Logo.png"
        alt="Lina's Mr & Mrs Gifts"
        className="h-11 w-auto rounded-xl object-contain shadow-[0_14px_28px_rgba(135,206,235,0.22)]"
      />
      <div className={`leading-none ${compact ? 'hidden sm:block' : ''}`}>
        <p className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.18em] text-white">
          Lina's Mr & Mrs Gifts
        </p>
      </div>
    </div>
  );
};

export default Logo;
