// scripts/dev.js
const { exec } = require('child_process');
const os = require('os');

const killPort = (port) => {
  const isWindows = os.platform() === 'win32';
  const command = isWindows 
    ? `netstat -ano | findstr :${port} | findstr LISTENING`
    : `lsof -i :${port} | grep LISTEN`;
  
  exec(command, (error, stdout) => {
    if (stdout) {
      const pid = isWindows 
        ? stdout.match(/\d+$/m)?.[0]
        : stdout.split(/\s+/)[1];
      
      if (pid) {
        const killCmd = isWindows ? `taskkill /F /PID ${pid}` : `kill -9 ${pid}`;
        exec(killCmd, () => {
          console.log(`✅ Killed process on port ${port}`);
          startDev();
        });
      } else {
        startDev();
      }
    } else {
      startDev();
    }
  });
};

const startDev = () => {
  exec('npm run dev:clean', { stdio: 'inherit' });
};

// Kill port 5000 trước khi start
killPort(5000);