/* ============================================================
   生日礼物网站 · 所有想改的东西，都在这个文件里
   ------------------------------------------------------------
   - friendName  她的名字 / 昵称
   - birthday    密码（她的生日）。格式写 YYYY-MM-DD，例如 "2006-12-25"
   - cover       封面图
   - music       配乐（循环播放），放到 assets/audio/ 后改这里的路径
   - voice       语音（播放一次，和配乐叠在一起），放你自己的录音后改这里的路径
   - photos      拍立得里显示的照片和配文，按顺序循环
   - message     打开门、吹灭蜡烛后出现的话（每一行是一段）
   - signature   落款
   ============================================================ */
window.GIFT_CONFIG = {
  friendName: "麻瑞颖",
  cover: "assets/cover.svg",
  birthday: "2006-12-25",

  music: "assets/audio/carousel-inst.mp3",
  voice: "assets/audio/voice.mp3",
  musicLabel: "BGM · 旋转木马 inst",

  // 以下照片已换成真实照片；按顺序循环播放，最多同时叠放 4 张
  // 想改配文，直接改每张后面的 caption 即可
  photos: [
    { src: "assets/photos/01-golden.jpg", caption: "金色传说" },
    { src: "assets/photos/02-selfie.jpg", caption: "两啥子" },
    { src: "assets/photos/03-call.jpg", caption: "猜猜哪来的✌︎' ֊'" },
    { src: "assets/photos/04-blur.jpg", caption: "好像在补作业" },
    { src: "assets/photos/05-costume.jpg", caption: "一个古风女子" }
  ],

  message: [
    "生日快乐，也祝你圣诞快乐。",
    "今天不用赶路，也不用照顾谁的情绪。",
    "吃一块甜蛋糕，收下所有祝福，许一个只属于自己的愿望。",
    "愿你新的一岁，被温柔以待，也对自己温柔一点。",
    "圣诞快乐，也生日快乐。"
  ],
  signature: "—— 你的朋友"
};
