/* 跟读录音：播放原句、录一遍、回放对比。录音只存在本机内存。 */
(function () {
  const U = App.util;
  let rec = null;
  let chunks = [];
  let stream = null;
  let url = "";

  function cleanup() {
    try {
      if (rec) {
        rec.onstop = null;
        if (rec.state !== "inactive") rec.stop();
      }
    } catch (e) {}
    rec = null;
    chunks = [];
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    if (url) URL.revokeObjectURL(url);
    url = "";
  }

  function status(text) {
    const el = document.getElementById("shadowStatus");
    if (el) el.textContent = text;
  }

  function open(text) {
    cleanup();
    U.openSheet("跟读一句", `<div class="shadow-box">
      <p class="shadow-text en">${U.esc(text)}</p>
      <div class="row">
        <button class="btn soft sm" data-action="shadow-play" data-text="${U.esc(text)}">${U.icon("speaker")} 播放原句</button>
        <button class="btn primary sm" data-action="shadow-record">开始录音</button>
        <button class="btn soft sm" data-action="shadow-stop">停止</button>
        <button class="btn ghost sm" data-action="shadow-playback">回放</button>
      </div>
      <audio id="shadowAudio" controls hidden></audio>
      <p class="tiny faint" id="shadowStatus">录音只在本机内存，不上传、不保存。先听原句，再录一遍对比。</p>
    </div>`);
  }

  App.actions["shadow-open"] = (el) => open(el.dataset.text || "");
  App.actions["shadow-play"] = (el) => {
    const text = el.dataset.text || "";
    if (text) App.audio.sentence(text, el);
  };
  App.actions["shadow-record"] = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      status("这个浏览器不支持录音，可以先用播放原句跟读。");
      return;
    }
    cleanup();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec = new MediaRecorder(stream);
      chunks = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        if (url) URL.revokeObjectURL(url);
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        url = URL.createObjectURL(blob);
        const audio = document.getElementById("shadowAudio");
        if (audio) { audio.src = url; audio.hidden = false; }
        status("录完了。点“回放”对比原句；录音只在本机。");
        if (stream) stream.getTracks().forEach((t) => t.stop());
        stream = null;
      };
      rec.start();
      status("录音中… 说完点“停止”。");
    } catch (e) {
      status("没有拿到麦克风权限，检查浏览器设置后再试。");
    }
  };
  App.actions["shadow-stop"] = () => {
    if (rec && rec.state !== "inactive") rec.stop();
    else status("还没有开始录音。");
  };
  App.actions["shadow-playback"] = () => {
    const audio = document.getElementById("shadowAudio");
    if (audio && audio.src) audio.play().catch(() => status("回放失败，重新录一次。"));
    else status("还没有录音。");
  };
  App.shadowCleanup = cleanup;
})();
