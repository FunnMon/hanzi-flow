// Layered light trails behind the title. Redraw only when the layout changes.
const tide = document.querySelector('#tide');
function drawTide() {
  const width = tide.clientWidth;
  const height = tide.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  tide.width = width * scale;
  tide.height = height * scale;
  const pen = tide.getContext('2d');
  pen.scale(scale, scale);
  pen.globalCompositeOperation = 'lighter';
  const color = pen.createLinearGradient(width * .29, 0, width, 0);
  color.addColorStop(0, '#1451ff00');
  color.addColorStop(.29, '#176fff55');
  color.addColorStop(.6, '#00cfff88');
  color.addColorStop(.85, '#6445ff99');
  color.addColorStop(1, '#685fff33');
  pen.strokeStyle = color;
  for (let i = 0; i < 84; i++) {
    const t = i / 83;
    pen.lineWidth = i % 9 ? .65 : 1.5;
    pen.beginPath();
    pen.moveTo(width * .28, height * (.75 - .35*t));
    pen.bezierCurveTo(width*.56, height*(.87 - .6*t), width*.61, height*(-.27 + .97*t), width*.81, height*(.39 + .18*t));
    pen.bezierCurveTo(width*.9, height*(.687 - .1755*t), width*.95, height*(.73 - .58*t), width*1.05, height*(.29 - .28*t));
    pen.stroke();
  }
}
drawTide();
window.addEventListener('resize', drawTide);
