module.exports = {
      content: ["./index.html"],
      theme: {
        extend: {
          fontFamily: {
            serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
            sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          },
          colors: {
            warm: {
              amber: '#f5b971',
              peach: '#f29f80',
              rose: '#e28b9c',
              sage: '#95c5a8',
              lavender: '#b5a8e6',
              ink: '#1a151c',
            }
          }
        }
      }
    };
