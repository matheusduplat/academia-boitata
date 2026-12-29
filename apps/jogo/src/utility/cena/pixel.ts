import { Container, Filter, GlProgram, Matrix, RenderTexture, Sprite, type Renderer } from 'pixi.js'

const VERTICE = `
in vec2 aPosition;
out vec2 vTextureCoord;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
void main(void) {
  vec2 p = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  p.x = p.x * (2.0 / uOutputTexture.x) - 1.0;
  p.y = p.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(p, 0.0, 1.0);
  vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`

/** Reduz a paleta e mistura os tons em xadrez, como na pixel art de jogos antigos. */
const FRAGMENTO = `
in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
float bayer(vec2 p) {
  vec2 a = mod(floor(p), 2.0);
  vec2 b = mod(floor(p * 0.5), 2.0);
  return (mod(a.x * 2.0 + a.y * 3.0, 4.0) * 4.0 + mod(b.x * 2.0 + b.y * 3.0, 4.0)) / 16.0 - 0.47;
}
void main(void) {
  vec4 c = texture(uTexture, vTextureCoord);
  vec3 cor = pow(max(c.rgb, 0.0), vec3(0.94));
  float cinza = dot(cor, vec3(0.299, 0.587, 0.114));
  cor = mix(vec3(cinza), cor, 1.14);
  cor = floor(clamp(cor + bayer(gl_FragCoord.xy) * 0.055, 0.0, 1.0) * 15.0 + 0.5) / 15.0;
  finalColor = vec4(cor, c.a);
}`

/** Desenha a cena em uma tela pequena e a amplia sem suavizar. */
export class TelaPixel {
  readonly sprite = new Sprite()
  private alvo: RenderTexture | null = null
  private filtro = new Filter({ glProgram: GlProgram.from({ vertex: VERTICE, fragment: FRAGMENTO, name: 'paleta-pixel' }), resolution: 1, antialias: 'off' })
  private palco = new Container()

  constructor(private lado: number) {
    this.palco.filters = [this.filtro]
  }

  ajustar(l: number, a: number, lado: number) {
    this.lado = lado
    this.alvo?.destroy(true)
    this.alvo = RenderTexture.create({ width: Math.ceil(l / lado), height: Math.ceil(a / lado), resolution: 1, antialias: false, scaleMode: 'nearest' })
    this.sprite.texture = this.alvo
    this.sprite.scale.set(lado)
  }

  desenhar(renderer: Renderer, mundo: Container) {
    if (!this.alvo) return
    if (mundo.parent !== this.palco) this.palco.addChild(mundo)
    renderer.render({ container: this.palco, target: this.alvo, transform: new Matrix().scale(1 / this.lado, 1 / this.lado), clear: true })
  }

  destruir() {
    this.sprite.destroy()
    this.alvo?.destroy(true)
    this.filtro.destroy()
  }
}
