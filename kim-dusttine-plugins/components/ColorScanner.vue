<template>
  <div class="text-center">
    <video ref="video" autoplay playsinline width="320" height="240"></video>
    <canvas ref="canvas" width="320" height="240" style="display: none;"></canvas>

    <div
      v-if="dominantColor"
      :style="{
        backgroundColor: `rgb(${dominantColor.join(',')})`,
        width: '100px',
        height: '100px',
        margin: '20px auto',
        border: '2px solid #000',
        borderRadius: '8px'
      }"
    ></div>

    <p v-if="dominantColor">RGB: {{ dominantColor.join(', ') }}</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      dominantColor: null,
    };
  },
  mounted() {
    this.startCamera();
  },
  methods: {
    async startCamera() {
      const video = this.$refs.video;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;

        video.onloadedmetadata = () => {
          video.play();
          setInterval(this.getColor, 1000); // every 1 second
        };
      } catch (err) {
        console.error('Error accessing camera:', err);
      }
    },
    getColor() {
      const video = this.$refs.video;
      const canvas = this.$refs.canvas;
      const context = canvas.getContext('2d');

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const img = new Image();
      img.src = canvas.toDataURL('image/jpeg');
      img.onload = () => {
        const color = this.$colorThief.getColor(img);
        this.dominantColor = color;
      };
    },
  },
};
</script>

<style scoped>
video {
  border: 2px solid #ccc;
  border-radius: 8px;
}
</style>
