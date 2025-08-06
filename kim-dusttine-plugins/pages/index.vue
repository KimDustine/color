<template>
  <v-container>
    <!-- SECTION: File Upload Color Scanner -->
    <v-card class="mb-5 pa-4">
      <h3 class="text-h6">🖼️ Dominant Color from Image File</h3>
      <input type="file" @change="onFileChange" />

      <div v-if="imageUrl" class="mt-3">
        <img :src="imageUrl" ref="image" @load="extractColor" style="max-width: 100%;" />
        <p v-if="dominantColor">
          Dominant Color:
          <span
            :style="{ backgroundColor: dominantColorStyle }"
            class="color-box"
          ></span>
          {{ dominantColor }}
        </p>
      </div>
    </v-card>

    <!-- SECTION: Live Camera Color Scanner -->
    <v-card class="pa-4">
      <h3 class="text-h6">🎥 Live Camera Color Scanner</h3>
      <video ref="video" autoplay playsinline width="300" height="225" style="border: 1px solid #ccc;" />
      <v-btn color="primary" class="mt-3" @click="captureColor">
        Scan Dominant Color
      </v-btn>

      <div v-if="dominantColorLive" class="mt-3">
        <p>Dominant Color from Camera:</p>
        <div
          :style="{ backgroundColor: `rgb(${dominantColorLive.join(',')})` }"
          class="color-box"
        ></div>
        <p>RGB: {{ dominantColorLive }}</p>
      </div>
      <canvas ref="canvas" width="300" height="225" style="display: none;" />
    </v-card>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      imageUrl: null,
      dominantColor: null,
      dominantColorLive: null,
    }
  },
  computed: {
    dominantColorStyle() {
      return this.dominantColor ? `rgb(${this.dominantColor.join(',')})` : 'transparent'
    },
  },
  mounted() {
    this.startCamera()
  },
  methods: {
    onFileChange(event) {
      const file = event.target.files[0]
      if (file) {
        this.imageUrl = URL.createObjectURL(file)
      }
    },
    extractColor() {
      const img = this.$refs.image
      if (img && img.complete) {
        try {
          const color = this.$colorThief.getColor(img)
          this.dominantColor = color
        } catch (e) {
          console.error('Error extracting color from image:', e)
        }
      }
    },
    async startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true })
        this.$refs.video.srcObject = stream
      } catch (err) {
        alert('Camera access denied.')
        console.error(err)
      }
    },
    captureColor() {
      const video = this.$refs.video
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      const img = new Image()
      img.src = canvas.toDataURL('image/jpeg')
      img.onload = () => {
        try {
          const color = this.$colorThief.getColor(img)
          this.dominantColorLive = color
        } catch (e) {
          console.error('Error extracting color from live feed:', e)
        }
      }
    }
  }
}
</script>

<style scoped>
.color-box {
  width: 40px;
  height: 40px;
  display: inline-block;
  border: 1px solid #333;
  margin-left: 10px;
  vertical-align: middle;
}
</style>
