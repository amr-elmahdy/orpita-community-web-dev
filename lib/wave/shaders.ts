// GLSL for the dotted wave field.
export const vertexShader = `
    uniform float uTime;
    uniform float uMaxHeight;
    uniform float uPointBaseSize;
    uniform float uPointSizeVariation;
    uniform float uPointScaleFactor;

    uniform float uAmp1, uFreq1, uSpeed1;
    uniform float uAmp2, uFreq2, uSpeed2;
    uniform float uAmp3, uFreq3, uSpeed3;

    uniform vec3 uColorLow;
    uniform vec3 uColorMid1;
    uniform vec3 uColorMid2;
    uniform vec3 uColorMid3;
    uniform vec3 uColorHigh;

    varying vec3 vColor;
    varying float vAlpha;

    void main() {
        vec3 pos = position;

        float wave1 = sin(pos.x * uFreq1 - uTime * uSpeed1) * cos(pos.z * uFreq1 * 0.8 - uTime * uSpeed1 * 0.6);
        float wave2 = sin((pos.x + pos.z) * uFreq2 - uTime * uSpeed2);
        float wave3 = sin(pos.x * uFreq3 + uTime * uSpeed3) * sin(pos.z * uFreq3 * 0.7 - uTime * uSpeed3 * 0.5);
        float wave4 = cos(pos.z * uFreq1 * 0.4 - uTime * uSpeed1 * 0.3) * 0.3;

        float y = wave1 * uAmp1 + wave2 * uAmp2 + wave3 * uAmp3 + wave4 * uAmp1 * 0.25;
        pos.y = y;

        float t = (y + uMaxHeight) / (2.0 * uMaxHeight);
        t = clamp(t, 0.0, 1.0);

        // Which of the three waves owns this dot. Each one pulls the colour ramp its own
        // way, so where the waves overlap the crests read as separate colour layers instead
        // of one violet mass. Height, size and density still come from t alone.
        float w1 = abs(wave1 * uAmp1);
        float w2 = abs(wave2 * uAmp2);
        float w3 = abs(wave3 * uAmp3);
        float wsum = max(w1 + w2 + w3, 0.0001);
        float tColor = clamp(t + ((w3 - w1) / wsum) * 0.18, 0.0, 1.0);

        vec3 color;
        if (tColor < 0.25) {
            color = mix(uColorLow, uColorMid1, tColor / 0.25);
        } else if (tColor < 0.5) {
            color = mix(uColorMid1, uColorMid2, (tColor - 0.25) / 0.25);
        } else if (tColor < 0.75) {
            color = mix(uColorMid2, uColorMid3, (tColor - 0.5) / 0.25);
        } else {
            color = mix(uColorMid3, uColorHigh, (tColor - 0.75) / 0.25);
        }

        vAlpha = 0.9;
        float boost = smoothstep(0.4, 1.0, t) * 0.15;
        vColor = clamp(color + vec3(boost), 0.0, 1.0);

        float heightFactor = 0.9 + t * 0.3;
        float worldSize = uPointBaseSize * heightFactor + uPointSizeVariation * t;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = worldSize * (uPointScaleFactor / -mvPosition.z);
        gl_PointSize = max(gl_PointSize, 1.2);
        gl_PointSize = min(gl_PointSize, 18.0);

        gl_Position = projectionMatrix * mvPosition;
    }
`;

export const fragmentShader = `
    uniform sampler2D uTexture;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
        vec4 tex = texture2D(uTexture, gl_PointCoord);
        float alpha = tex.a * vAlpha;
        vec3 finalColor = vColor + vec3(tex.r * 0.1);
        gl_FragColor = vec4(finalColor, alpha);
    }
`;
