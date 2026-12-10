/* Static authored art data. */
globalThis.PersonaCorePack={
  "schemaVersion": 1,
  "id": "core-anime",
  "version": "1.0.0",
  "title": "Core Anime starter",
  "license": "Original Persona project artwork; no third-party art included.",
  "canvas": {
    "width": 480,
    "height": 860,
    "portrait": [
      143,
      31,
      194,
      249
    ]
  },
  "views": [
    "front",
    "portrait"
  ],
  "order": [
    "hair-rear",
    "base",
    "outfit-bottom",
    "shoes",
    "outfit-top",
    "face",
    "eyes",
    "brows",
    "nose",
    "mouth",
    "face-ink",
    "hair-front",
    "jewelry"
  ],
  "anchors": {
    "leftForearm": [
      123,
      483
    ],
    "rightForearm": [
      357,
      483
    ],
    "leftHand": [
      109,
      558
    ],
    "rightHand": [
      371,
      558
    ],
    "leftCheek": [
      284,
      201
    ],
    "rightCheek": [
      196,
      201
    ],
    "leftEar": [
      319,
      173
    ],
    "rightEar": [
      161,
      173
    ],
    "leftBrow": [
      275,
      131
    ],
    "rightBrow": [
      205,
      131
    ],
    "nose": [
      240,
      194
    ],
    "neck": [
      240,
      271
    ]
  },
  "layers": [
    {
      "slot": "base",
      "id": "standard",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M217 241 L216 279 Q202 292 181 298 L190 326 Q240 346 290 326 L299 298 Q278 292 264 279 L263 241 Z\" fill=\"@skin\" stroke=\"@ink\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M217 245 Q239 265 263 246 L264 279 Q248 291 216 280 Z\" fill=\"@skinShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M180 302 C154 300 139 320 133 353 L118 431 Q111 476 101 527 L93 546 Q87 565 99 580 L106 586 Q112 588 113 580 L108 569 L112 584 Q116 588 120 583 L120 568 L125 579 Q130 579 130 573 L127 552 Q124 544 125 536 L150 460 L171 382 L190 334 Z\" fill=\"@skin\" stroke=\"@ink\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M140 355 Q152 363 155 381 L134 465 L115 535 L112 558 L105 552 L111 528 Q117 470 126 431 Z\" fill=\"@skinShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M99 559 L104 568 M109 553 L116 565\" fill=\"none\" stroke=\"@skinShade\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M180 302 C154 300 139 320 133 353 L118 431 Q111 476 101 527 L93 546 Q87 565 99 580 L106 586 Q112 588 113 580 L108 569 L112 584 Q116 588 120 583 L120 568 L125 579 Q130 579 130 573 L127 552 Q124 544 125 536 L150 460 L171 382 L190 334 Z\" fill=\"@skin\" stroke=\"@ink\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M140 355 Q152 363 155 381 L134 465 L115 535 L112 558 L105 552 L111 528 Q117 470 126 431 Z\" fill=\"@skinShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M99 559 L104 568 M109 553 L116 565\" fill=\"none\" stroke=\"@skinShade\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "face",
      "id": "oval",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M171 154 Q154 148 156 168 Q158 188 175 190 L177 177 Z\" fill=\"@skin\" stroke=\"@ink\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M164 160 Q171 161 169 177\" fill=\"none\" stroke=\"@skinShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M171 154 Q154 148 156 168 Q158 188 175 190 L177 177 Z\" fill=\"@skin\" stroke=\"@ink\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M164 160 Q171 161 169 177\" fill=\"none\" stroke=\"@skinShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M166 135 C166 85 194 59 240 59 C286 59 314 86 314 135 L311 169 Q308 199 290 220 Q270 244 240 254 Q209 244 189 220 Q171 199 169 169 Z\" fill=\"@skin\" stroke=\"@ink\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M172 145 Q178 179 192 207 Q210 233 240 248 Q204 245 185 223 Q168 203 167 166 Z\" fill=\"@skinShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "eyes",
      "id": "soft",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<defs><clipPath id=\"eye-soft\"><path d=\"M181 159 Q190 144 211 145 Q225 146 228 157 Q222 173 205 175 Q188 173 181 159 Z\"/></clipPath></defs><path d=\"M181 159 Q190 144 211 145 Q225 146 228 157 Q222 173 205 175 Q188 173 181 159 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-soft)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><defs><clipPath id=\"eye-soft-r\"><path d=\"M181 159 Q190 144 211 145 Q225 146 228 157 Q222 173 205 175 Q188 173 181 159 Z\"/></clipPath></defs><path d=\"M181 159 Q190 144 211 145 Q225 146 228 157 Q222 173 205 175 Q188 173 181 159 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-soft-r)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "eyes",
      "id": "sharp",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<defs><clipPath id=\"eye-sharp\"><path d=\"M181 157 Q191 148 211 145 Q224 145 228 154 Q221 170 204 173 Q189 171 181 157 Z\"/></clipPath></defs><path d=\"M181 157 Q191 148 211 145 Q224 145 228 154 Q221 170 204 173 Q189 171 181 157 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-sharp)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><defs><clipPath id=\"eye-sharp-r\"><path d=\"M181 157 Q191 148 211 145 Q224 145 228 154 Q221 170 204 173 Q189 171 181 157 Z\"/></clipPath></defs><path d=\"M181 157 Q191 148 211 145 Q224 145 228 154 Q221 170 204 173 Q189 171 181 157 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-sharp-r)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "eyes",
      "id": "round",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<defs><clipPath id=\"eye-round\"><path d=\"M182 159 Q189 141 208 141 Q225 141 229 157 Q225 177 207 178 Q188 177 182 159 Z\"/></clipPath></defs><path d=\"M182 159 Q189 141 208 141 Q225 141 229 157 Q225 177 207 178 Q188 177 182 159 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-round)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><defs><clipPath id=\"eye-round-r\"><path d=\"M182 159 Q189 141 208 141 Q225 141 229 157 Q225 177 207 178 Q188 177 182 159 Z\"/></clipPath></defs><path d=\"M182 159 Q189 141 208 141 Q225 141 229 157 Q225 177 207 178 Q188 177 182 159 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-round-r)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "eyes",
      "id": "relaxed",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<defs><clipPath id=\"eye-relaxed\"><path d=\"M181 159 Q190 150 211 150 Q224 150 228 158 Q220 169 205 170 Q188 169 181 159 Z\"/></clipPath></defs><path d=\"M181 159 Q190 150 211 150 Q224 150 228 158 Q220 169 205 170 Q188 169 181 159 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-relaxed)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><defs><clipPath id=\"eye-relaxed-r\"><path d=\"M181 159 Q190 150 211 150 Q224 150 228 158 Q220 169 205 170 Q188 169 181 159 Z\"/></clipPath></defs><path d=\"M181 159 Q190 150 211 150 Q224 150 228 158 Q220 169 205 170 Q188 169 181 159 Z\" fill=\"#fff9f6\" stroke=\"@ink\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g clip-path=\"url(#eye-relaxed-r)\"><ellipse cx=\"205\" cy=\"158\" rx=\"13\" ry=\"16\" fill=\"@eyes\" stroke=\"@eyeDark\" stroke-width=\"1.4\"/><ellipse cx=\"205\" cy=\"154\" rx=\"10.5\" ry=\"12\" fill=\"@eyeDark\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"205\" cy=\"157\" rx=\"5.1\" ry=\"10\" fill=\"#211c33\" stroke=\"none\" stroke-width=\"1\"/><path d=\"M194 162 Q205 177 216 162 Q212 172 205 174 Q197 171 194 162 Z\" fill=\"@eyeLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"199\" cy=\"151\" rx=\"3.8\" ry=\"4.4\" fill=\"#fff\" stroke=\"none\" stroke-width=\"1\"/><ellipse cx=\"211\" cy=\"165\" rx=\"1.8\" ry=\"2.4\" fill=\"#fff6ed\" stroke=\"none\" stroke-width=\"1\"/></g><path d=\"M181 159 L176 152 Q184 153 188 151 Q184 156 181 159 Z\" fill=\"@ink\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "brows",
      "id": "neutral",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M185 133 Q205 126 223 133 Q208 131 186 136 Z\" fill=\"@hairDark\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M185 133 Q205 126 223 133 Q208 131 186 136 Z\" fill=\"@hairDark\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "nose",
      "id": "small",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M241 178 Q239 186 235 194 Q241 197 246 193 Z\" fill=\"@skinShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M236 195 Q240 197 243 195\" fill=\"none\" stroke=\"@skinShade\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "mouth",
      "id": "neutral",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M228 218 Q240 220 252 218\" fill=\"none\" stroke=\"@lip\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "mouth",
      "id": "smile",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M224 216 Q240 219 256 216 Q240 233 224 216 Z\" fill=\"@lip\" stroke=\"#694353\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M227 218 Q240 221 253 218 Q240 225 227 218 Z\" fill=\"#fff1ec\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "mouth",
      "id": "confident",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M225 219 Q241 223 255 214\" fill=\"none\" stroke=\"@lip\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "mouth",
      "id": "surprised",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<ellipse cx=\"240\" cy=\"219\" rx=\"5.8\" ry=\"6.7\" fill=\"@lip\" stroke=\"#694353\" stroke-width=\"1.1\"/>"
    },
    {
      "slot": "mouth",
      "id": "thoughtful",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M230 219 Q239 217 249 219\" fill=\"none\" stroke=\"@lip\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "mouth",
      "id": "annoyed",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M229 222 Q240 214 252 222\" fill=\"none\" stroke=\"@lip\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "long",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M160 112 Q147 56 216 45 Q279 24 316 73 Q339 125 332 187 C336 242 352 319 331 371 Q317 407 300 418 L291 394 Q276 417 253 425 L243 405 Q212 426 191 410 L183 390 Q160 406 146 388 C129 338 148 276 145 205 Q140 150 160 112 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M156 150 C151 230 172 303 152 374 Q170 398 184 374 Q175 310 184 246 Z\" fill=\"@hairShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M171 161 Q158 246 169 303 Q179 347 167 384 M308 158 Q326 247 313 304 Q315 358 300 388\" fill=\"none\" stroke=\"@hairDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "long",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M157 144 C147 91 174 47 230 43 C284 32 331 73 323 141 Q307 131 300 102 Q283 121 265 127 L274 104 Q255 131 222 142 L237 110 Q211 139 185 144 L194 120 Q174 139 168 160 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M163 111 Q170 62 221 51 Q261 43 294 64 Q262 53 230 65 Q196 74 178 108 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 105 Q198 71 238 63 M224 136 Q248 113 259 87 M277 119 Q291 107 294 92\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M165 117 Q156 156 169 190 Q179 219 169 252 Q164 279 150 300 Q179 297 184 271 Q194 238 183 204 Q174 168 178 142 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M169 153 Q168 185 180 215 Q186 247 174 271 Q178 240 168 211 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M165 117 Q156 156 169 190 Q179 219 169 252 Q164 279 150 300 Q179 297 184 271 Q194 238 183 204 Q174 168 178 142 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M169 153 Q168 185 180 215 Q186 247 174 271 Q178 240 168 211 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "hair-rear",
      "id": "bob",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M158 105 Q160 52 231 43 Q304 40 323 102 Q338 172 323 253 Q304 268 285 263 L195 263 Q169 270 151 252 Q144 177 158 105 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "bob",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M155 145 Q145 86 182 57 Q217 32 259 48 Q306 39 322 91 Q331 122 310 161 L298 123 Q281 106 265 83 Q239 123 206 138 Q181 146 165 159 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M164 110 Q181 57 225 53 Q248 48 271 57 Q214 61 181 119 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 132 Q226 117 253 76 M281 88 Q301 101 307 127\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "short",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "short",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M157 144 C147 91 174 47 230 43 C284 32 331 73 323 141 Q307 131 300 102 Q283 121 265 127 L274 104 Q255 131 222 142 L237 110 Q211 139 185 144 L194 120 Q174 139 168 160 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M163 111 Q170 62 221 51 Q261 43 294 64 Q262 53 230 65 Q196 74 178 108 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 105 Q198 71 238 63 M224 136 Q248 113 259 87 M277 119 Q291 107 294 92\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "bun",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<ellipse cx=\"240\" cy=\"55\" rx=\"42\" ry=\"37\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\"/><path d=\"M216 39 Q238 20 261 39 M206 53 Q239 34 273 53\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "bun",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M155 145 Q145 86 182 57 Q217 32 259 48 Q306 39 322 91 Q331 122 310 161 L298 123 Q281 106 265 83 Q239 123 206 138 Q181 146 165 159 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M164 110 Q181 57 225 53 Q248 48 271 57 Q214 61 181 119 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 132 Q226 117 253 76 M281 88 Q301 101 307 127\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "ponytail",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M302 102 Q347 59 376 103 C407 158 350 227 370 304 Q380 346 349 368 Q361 323 339 285 Q310 250 333 186 Q349 135 302 102 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M353 112 Q378 169 347 224 Q333 257 354 310\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "ponytail",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M155 145 Q145 86 182 57 Q217 32 259 48 Q306 39 322 91 Q331 122 310 161 L298 123 Q281 106 265 83 Q239 123 206 138 Q181 146 165 159 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M164 110 Q181 57 225 53 Q248 48 271 57 Q214 61 181 119 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 132 Q226 117 253 76 M281 88 Q301 101 307 127\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "braid",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M310 129 Q353 148 338 203 Q351 228 337 251 Q351 275 337 298 Q350 325 330 346 Q331 362 316 377 Q302 362 307 344 Q288 322 305 298 Q289 270 306 251 Q288 224 304 203 Q290 166 310 129 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M307 205 L337 226 L306 250 L338 274 L305 297 L333 324 L307 344\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "braid",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M157 144 C147 91 174 47 230 43 C284 32 331 73 323 141 Q307 131 300 102 Q283 121 265 127 L274 104 Q255 131 222 142 L237 110 Q211 139 185 144 L194 120 Q174 139 168 160 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M163 111 Q170 62 221 51 Q261 43 294 64 Q262 53 230 65 Q196 74 178 108 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 105 Q198 71 238 63 M224 136 Q248 113 259 87 M277 119 Q291 107 294 92\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "wavy",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M164 102 Q169 42 239 43 Q309 36 324 110 C340 166 321 204 338 252 Q361 298 335 331 Q317 353 338 383 Q314 417 283 398 Q255 431 234 403 Q197 427 181 402 Q153 423 138 390 Q162 359 139 328 Q122 300 145 264 Q162 231 143 188 Q137 139 164 102 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M312 167 Q302 225 326 265 Q350 302 316 342 Q302 365 318 389\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "wavy",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M157 144 C147 91 174 47 230 43 C284 32 331 73 323 141 Q307 131 300 102 Q283 121 265 127 L274 104 Q255 131 222 142 L237 110 Q211 139 185 144 L194 120 Q174 139 168 160 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M163 111 Q170 62 221 51 Q261 43 294 64 Q262 53 230 65 Q196 74 178 108 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 105 Q198 71 238 63 M224 136 Q248 113 259 87 M277 119 Q291 107 294 92\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M165 117 Q156 156 169 190 Q179 219 169 252 Q164 279 150 300 Q179 297 184 271 Q194 238 183 204 Q174 168 178 142 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M169 153 Q168 185 180 215 Q186 247 174 271 Q178 240 168 211 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M165 117 Q156 156 169 190 Q179 219 169 252 Q164 279 150 300 Q179 297 184 271 Q194 238 183 204 Q174 168 178 142 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M169 153 Q168 185 180 215 Q186 247 174 271 Q178 240 168 211 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "hair-rear",
      "id": "bald",
      "views": [
        "front",
        "portrait"
      ],
      "art": ""
    },
    {
      "slot": "hair-front",
      "id": "bald",
      "views": [
        "front",
        "portrait"
      ],
      "art": ""
    },
    {
      "slot": "hair-rear",
      "id": "hime",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M160 112 Q147 56 216 45 Q279 24 316 73 Q339 125 332 187 C336 242 352 319 331 371 Q317 407 300 418 L291 394 Q276 417 253 425 L243 405 Q212 426 191 410 L183 390 Q160 406 146 388 C129 338 148 276 145 205 Q140 150 160 112 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M156 150 C151 230 172 303 152 374 Q170 398 184 374 Q175 310 184 246 Z\" fill=\"@hairShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M171 161 Q158 246 169 303 Q179 347 167 384 M308 158 Q326 247 313 304 Q315 358 300 388\" fill=\"none\" stroke=\"@hairDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "hime",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M157 147 Q145 78 193 51 Q239 30 285 50 Q330 78 323 144 L303 138 L298 134 L182 134 L177 139 L166 155 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M168 104 Q179 62 226 50 Q274 43 300 76 Q260 57 222 69 Q191 79 168 104 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M190 82 L186 132 M217 73 L215 133 M264 73 L267 133 M289 84 L294 133\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M162 112 Q154 145 162 185 L162 233 L185 233 L185 146 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M162 112 Q154 145 162 185 L162 233 L185 233 L185 146 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "hair-rear",
      "id": "twin-tails",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M166 94 Q117 59 96 113 C76 166 113 207 90 266 Q72 312 103 346 Q99 316 124 286 Q148 255 125 199 Q104 142 166 94 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M166 94 Q117 59 96 113 C76 166 113 207 90 266 Q72 312 103 346 Q99 316 124 286 Q148 255 125 199 Q104 142 166 94 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "twin-tails",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M157 144 C147 91 174 47 230 43 C284 32 331 73 323 141 Q307 131 300 102 Q283 121 265 127 L274 104 Q255 131 222 142 L237 110 Q211 139 185 144 L194 120 Q174 139 168 160 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M163 111 Q170 62 221 51 Q261 43 294 64 Q262 53 230 65 Q196 74 178 108 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 105 Q198 71 238 63 M224 136 Q248 113 259 87 M277 119 Q291 107 294 92\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "messy",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "messy",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M153 151 L149 119 L136 90 L158 89 L158 53 L179 65 L202 34 L218 54 L249 28 L258 48 L285 40 L285 64 L318 56 L311 80 L339 104 L323 118 L326 149 L305 130 L289 101 L275 132 L260 116 L232 143 L239 110 L202 143 L202 118 L177 151 L171 131 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-rear",
      "id": "side-part",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M159 120 Q151 57 219 43 Q278 32 315 75 Q337 117 322 192 Q317 228 298 238 L287 223 Q261 247 240 234 Q209 250 190 227 L171 239 Q153 216 156 190 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "hair-front",
      "id": "side-part",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M155 145 Q145 86 182 57 Q217 32 259 48 Q306 39 322 91 Q331 122 310 161 L298 123 Q281 106 265 83 Q239 123 206 138 Q181 146 165 159 Z\" fill=\"@hair\" stroke=\"@hairDark\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M164 110 Q181 57 225 53 Q248 48 271 57 Q214 61 181 119 Z\" fill=\"@hairLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 132 Q226 117 253 76 M281 88 Q301 101 307 127\" fill=\"none\" stroke=\"@hairShade\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "outfit-bottom",
      "id": "casual",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M185 456 Q240 472 295 456 L307 496 Q308 548 294 611 L287 674 L285 788 Q273 800 249 790 L243 672 L240 587 L237 672 L231 790 Q207 800 195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottom\" stroke=\"@ink\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M188 482 Q209 505 208 565 L215 673 L216 788 L195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M188 482 Q209 505 208 565 L215 673 L216 788 L195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M240 494 L240 587 M187 510 Q193 544 211 552 M293 510 Q287 544 269 552\" fill=\"none\" stroke=\"@bottomDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "outfit-top",
      "id": "casual",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M181 295 Q203 288 216 282 Q240 311 264 282 Q277 288 299 295 L331 319 L319 370 L293 363 L286 401 Q288 433 300 472 Q240 491 180 472 Q192 433 194 401 L187 363 L161 370 L149 319 Z\" fill=\"@top\" stroke=\"@ink\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 300 L194 317 L183 360 L194 401 Q191 434 180 472 Q197 478 214 480 Q207 439 211 406 Q206 365 204 337 Z\" fill=\"@topShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M215 283 Q240 312 265 283 M154 326 L166 366 M326 326 L314 366 M188 464 Q240 480 292 464\" fill=\"none\" stroke=\"@topDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
      "coveredForearm": false
    },
    {
      "slot": "shoes",
      "id": "casual",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "outfit-bottom",
      "id": "formal",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M185 456 Q240 472 295 456 L307 496 Q308 548 294 611 L287 674 L285 788 Q273 800 249 790 L243 672 L240 587 L237 672 L231 790 Q207 800 195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottom\" stroke=\"@ink\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M188 482 Q209 505 208 565 L215 673 L216 788 L195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M188 482 Q209 505 208 565 L215 673 L216 788 L195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M240 494 L240 587 M187 510 Q193 544 211 552 M293 510 Q287 544 269 552\" fill=\"none\" stroke=\"@bottomDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "outfit-top",
      "id": "formal",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M179 295 L216 282 L240 308 L264 282 L301 295 L322 312 L354 433 L367 530 L340 540 L317 458 L292 365 L287 414 L299 478 Q240 491 181 478 L193 414 L188 365 L163 458 L140 540 L113 530 L126 433 L158 312 Z\" fill=\"@top\" stroke=\"@ink\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M179 300 L196 330 L192 415 L181 478 L207 483 L216 386 Z\" fill=\"@topShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M179 300 L196 330 L192 415 L181 478 L207 483 L216 386 Z\" fill=\"@topShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M216 282 L240 309 L264 282 L264 476 L216 476 Z\" fill=\"#f8efed\" stroke=\"@topDark\" stroke-width=\"1.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M208 284 L240 309 L222 342 L198 308 Z M272 284 L240 309 L258 342 L282 308 Z\" fill=\"@top\" stroke=\"@topDark\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M240 340 V471 M128 521 L144 528 M336 528 L352 521\" fill=\"none\" stroke=\"@topDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
      "coveredForearm": true
    },
    {
      "slot": "shoes",
      "id": "formal",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "outfit-bottom",
      "id": "athletic",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M181 464 Q240 477 299 464 L300 522 L288 650 L284 790 Q268 798 251 791 L244 663 L240 581 L236 663 L229 791 Q212 798 196 790 L192 650 L180 522 Z\" fill=\"@bottom\" stroke=\"@ink\" stroke-width=\"2.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 493 L190 495 L200 654 L203 787 L196 790 L192 650 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M181 493 L190 495 L200 654 L203 787 L196 790 L192 650 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "outfit-top",
      "id": "athletic",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M181 295 Q203 288 216 282 Q240 311 264 282 Q277 288 299 295 L331 319 L319 370 L293 363 L286 401 Q288 433 300 472 Q240 491 180 472 Q192 433 194 401 L187 363 L161 370 L149 319 Z\" fill=\"@top\" stroke=\"@ink\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 300 L194 317 L183 360 L194 401 Q191 434 180 472 Q197 478 214 480 Q207 439 211 406 Q206 365 204 337 Z\" fill=\"@topShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M215 283 Q240 312 265 283 M154 326 L166 366 M326 326 L314 366 M188 464 Q240 480 292 464\" fill=\"none\" stroke=\"@topDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M178 300 L187 310 L175 356 L165 358 L156 323 Z\" fill=\"@topLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M178 300 L187 310 L175 356 L165 358 L156 323 Z\" fill=\"@topLight\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M240 303 V468\" fill=\"none\" stroke=\"@topDark\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
      "coveredForearm": false
    },
    {
      "slot": "shoes",
      "id": "athletic",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    },
    {
      "slot": "outfit-bottom",
      "id": "adventure",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M185 456 Q240 472 295 456 L307 496 Q308 548 294 611 L287 674 L285 788 Q273 800 249 790 L243 672 L240 587 L237 672 L231 790 Q207 800 195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottom\" stroke=\"@ink\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M188 482 Q209 505 208 565 L215 673 L216 788 L195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M188 482 Q209 505 208 565 L215 673 L216 788 L195 788 L193 674 L186 611 Q172 548 173 496 Z\" fill=\"@bottomShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M240 494 L240 587 M187 510 Q193 544 211 552 M293 510 Q287 544 269 552\" fill=\"none\" stroke=\"@bottomDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    {
      "slot": "outfit-top",
      "id": "adventure",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M179 295 L216 282 L240 308 L264 282 L301 295 L322 312 L354 433 L367 530 L340 540 L317 458 L292 365 L287 414 L299 478 Q240 491 181 478 L193 414 L188 365 L163 458 L140 540 L113 530 L126 433 L158 312 Z\" fill=\"@top\" stroke=\"@ink\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M179 300 L196 330 L192 415 L181 478 L207 483 L216 386 Z\" fill=\"@topShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M179 300 L196 330 L192 415 L181 478 L207 483 L216 386 Z\" fill=\"@topShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M216 282 L240 309 L264 282 L264 476 L216 476 Z\" fill=\"#f8efed\" stroke=\"@topDark\" stroke-width=\"1.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M208 284 L240 309 L222 342 L198 308 Z M272 284 L240 309 L258 342 L282 308 Z\" fill=\"@top\" stroke=\"@topDark\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M240 340 V471 M128 521 L144 528 M336 528 L352 521\" fill=\"none\" stroke=\"@topDark\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 460 Q240 471 299 460 L302 474 Q240 487 178 474 Z\" fill=\"@bottomShade\" stroke=\"@ink\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M228 462 H252 V479 H228 Z\" fill=\"@accent\" stroke=\"@ink\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M185 320 L280 451\" fill=\"none\" stroke=\"@accent\" stroke-width=\"4.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
      "coveredForearm": true
    },
    {
      "slot": "shoes",
      "id": "adventure",
      "views": [
        "front",
        "portrait"
      ],
      "art": "<path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(480 0) scale(-1 1)\"><path d=\"M196 779 Q212 787 231 779 L232 805 Q236 824 230 835 L180 835 Q173 828 181 817 L194 804 Z\" fill=\"@shoes\" stroke=\"@ink\" stroke-width=\"2.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M181 825 Q199 831 231 823 L230 835 L180 835 Z\" fill=\"@shoeShade\" stroke=\"none\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M196 802 L222 805 M192 808 L220 812\" fill=\"none\" stroke=\"@shoeLight\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>"
    }
  ]
};
