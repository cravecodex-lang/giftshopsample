const Logo = ({ compact = false, darkText = false }) => {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/Lina's Mr & Mrs Gifts Logo.png"
        alt="Lina's Mr & Mrs Gifts"
        className="h-11 w-auto object-contain"
      />
      <div className={`leading-none ${compact ? 'hidden sm:block' : ''}`}>
        <p className={`whitespace-nowrap text-sm font-semibold uppercase tracking-[0.18em] ${darkText ? 'text-[#183B56]' : 'text-white'}`}>
          Lina's Mr & Mrs Gifts
        </p>
      </div>
    </div>
  );
};

export default Logo;
