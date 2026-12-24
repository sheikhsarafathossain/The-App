export function GeometricPanel() {
  return (
    <svg
      className="auth-visual-svg"
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6a85d9" />
          <stop offset="50%" stopColor="#4662b8" />
          <stop offset="100%" stopColor="#263f8c" />
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#bgGrad)" />
      <polygon points="0,0 240,0 160,180" fill="#738ee0" />
      <polygon points="240,0 470,0 310,160" fill="#5e78cc" />
      <polygon points="470,0 800,0 590,170" fill="#4f6bc4" />
      <polygon points="0,0 160,180 0,240" fill="#829be8" />
      <polygon points="240,0 310,160 160,180" fill="#647fd4" />
      <polygon points="470,0 590,170 310,160" fill="#4863b8" />
      <polygon points="800,0 800,260 590,170" fill="#3f59ad" />

      <polygon points="0,240 160,180 210,360" fill="#5973c7" />
      <polygon points="160,180 310,160 210,360" fill="#7690e0" />
      <polygon points="310,160 520,340 210,360" fill="#516bc2" />
      <polygon points="310,160 590,170 520,340" fill="#3b54a6" />
      <polygon points="590,170 800,260 660,400" fill="#5771c4" />
      <polygon points="590,170 660,400 520,340" fill="#445eb3" />
      <polygon points="800,260 800,520 660,400" fill="#314999" />

      <polygon points="0,240 210,360 0,500" fill="#425db0" />
      <polygon points="210,360 360,540 0,500" fill="#617cd1" />
      <polygon points="210,360 520,340 360,540" fill="#3e59ad" />
      <polygon points="520,340 660,400 540,580" fill="#4d67bd" />
      <polygon points="520,340 540,580 360,540" fill="#2f4896" />
      <polygon points="660,400 800,520 540,580" fill="#3c55a8" />

      <polygon points="0,500 360,540 170,700" fill="#3751a3" />
      <polygon points="0,500 170,700 0,780" fill="#5670c2" />
      <polygon points="360,540 540,580 390,760" fill="#4964ba" />
      <polygon points="360,540 390,760 170,700" fill="#2c448f" />
      <polygon points="540,580 800,520 690,740" fill="#29408a" />
      <polygon points="540,580 690,740 390,760" fill="#3a54a6" />
      <polygon points="800,520 800,800 690,740" fill="#445eb3" />

      <polygon points="0,780 170,700 260,890" fill="#304899" />
      <polygon points="170,700 390,760 260,890" fill="#536ec2" />
      <polygon points="390,760 570,920 260,890" fill="#243a82" />
      <polygon points="390,760 690,740 570,920" fill="#415bad" />
      <polygon points="690,740 800,800 660,1000" fill="#2a418a" />
      <polygon points="690,740 660,1000 570,920" fill="#354fa1" />

      <polygon points="0,780 260,890 0,1000" fill="#21367a" />
      <polygon points="260,890 570,920 340,1000" fill="#3b54a6" />
      <polygon points="0,1000 260,890 340,1000" fill="#2e4696" />
      <polygon points="570,920 660,1000 340,1000" fill="#23387d" />
      <polygon points="800,800 800,1000 660,1000" fill="#1d306e" />
    </svg>
  )
}
