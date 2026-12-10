#!/usr/bin/env python3
"""
Generate Turkish narration audio (with synchronized subtitle cues via edge-tts),
copy generated cinematic artwork into public/images/,
synthesize a warm Sufi-inspired ambient musical bed (ney/tanbur drone + gentle river ambience),
and output src/data/scenes.json with exact measured durations so the final video is ~5:00 (300s).
"""

import asyncio
import glob
import json
import math
import os
import shutil
import struct
import subprocess
import wave
from pathlib import Path
import edge_tts

ROOT = Path("/home/antigravity/mrtysldr/YunusEmre-")
ARTIFACTS_DIR = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/dea53cd1-0780-4a18-b9f4-5b24caf7c7d2")
PUBLIC_DIR = ROOT / "public"
IMAGES_DIR = PUBLIC_DIR / "images"
AUDIO_DIR = PUBLIC_DIR / "audio"
DATA_DIR = ROOT / "src" / "data"

VOICE = "tr-TR-AhmetNeural"
RATE = "+0%"
PITCH = "-2Hz"

SCENES = [
    {
        "id": "scene_01",
        "chapter": "ÖNSÖZ • DERTLİ DOLAP",
        "title": "Dertli Dolap ve Bir Beşiğin Türküsü",
        "subtitle_year": "13. Yüzyıl Anadolu’su — Nezihe Araz’ın Kaleminden",
        "image_prefix": "scene_01_dolap",
        "quote": "Benim adım dertli dolap,\nSuyum akar yalap yalap,\nBöyle emreylemiş Çalap,\nDerdim vardır inilerim.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.0, "endScale": 1.09, "startX": 0, "endX": -24, "startY": 0, "endY": -10},
        "lead_pad": 2.4,
        "tail_pad": 1.4,
        "narration": (
            "Nezihe Araz, bin dokuz yüz altmış birde yayımlanan Dertli Dolap’a bir beşik hatırasıyla başlar. "
            "Büyükannesi Bülbül Hanım’ın beşiğini sallarken okuduğu o yanık Yunus ilahisi, bir ömür yüreğinde döner. "
            "On üçüncü yüzyılın kıtlık ve ayrılıklarla sarsılan Anadolu’sunda gönülleri birleştiren Yunus Emre’nin ömrü, "
            "Nezihe Araz’ın kaleminde üç menzilde anlatılır: Cünûn, Fünûn ve Sükûn."
        ),
    },
    {
        "id": "scene_02",
        "chapter": "I. BÖLÜM • CÜNÛN",
        "title": "“Allah’ım, Varsan Bana Varlığını Bildir!”",
        "subtitle_year": "Sarıköy’de Kıtlık ve İlk Büyük Dönüm Noktası",
        "image_prefix": "scene_02_ciftci_kitlik",
        "quote": "“Allah’ım, varsan\nbana varlığını bildir!”\n\nAşkın aldı benden beni,\nBana seni gerek seni.",
        "quote_source": "Dertli Dolap — Yunus Emre",
        "ken_burns": {"startScale": 1.08, "endScale": 1.0, "startX": -18, "endX": 18, "startY": -6, "endY": 6},
        "lead_pad": 1.2,
        "tail_pad": 1.2,
        "narration": (
            "İlk bölüm olan Cünûn, Yunus’un en derin iç fırtınasıyla başlar. "
            "Kuraklığın kavurduğu Sarıköy’de toprağını süren genç Yunus, yalnızca kıtlığın değil, yüreğini yakan büyük bir arayışın pençesindedir. "
            "Bir gece gökyüzüne dönüp bütün benliğiyle haykırır: Allah’ım, varsan bana varlığını bildir! "
            "Nezihe Araz’ın kaleminde bu sarsıcı yakarış, Yunus’u hakikat yolculuğuna çıkaran ilk büyük dönüm noktasıdır."
        ),
    },
    {
        "id": "scene_03",
        "chapter": "I. BÖLÜM • CÜNÛN",
        "title": "Hacı Bektaş-ı Veli: Nefes mi, Buğday mı?",
        "subtitle_year": "Sulucakarahöyük Dergâhı — İkinci Büyük Dönüm Noktası",
        "image_prefix": "scene_03_hacibektas",
        "quote": "“Nefes mi istersin Yunus,\nyoksa buğday mı?”\n\n“Senin kilidini Tapduk Emre’ye verdik.”",
        "quote_source": "Hacı Bektaş-ı Veli — Dertli Dolap",
        "ken_burns": {"startScale": 1.0, "endScale": 1.08, "startX": 14, "endX": -18, "startY": 4, "endY": -8},
        "lead_pad": 1.1,
        "tail_pad": 1.1,
        "narration": (
            "İkinci büyük dönüm noktası, Hacı Bektaş-ı Veli Hazretleri’nin huzurunda yaşanır. "
            "Köyünün açlığına çare arayan Yunus, dağlardan topladığı alıçları dergâha getirir. "
            "Hünkâr ona derin bir nazarla hitap eder: Her alıcına nefes mi istersin, yoksa buğday mı? "
            "Yunus üç kez, ben nefesi neyleyeyim, bana buğday gerek der; Hünkâr her çekirdeğe on nefes önerse de buğdayı seçer. "
            "Fakat yolda pişman olup geri koştuğunda Hacı Bektaş gülümser: Geç kaldın Yunus, senin kilidini Tapduk Emre’ye verdik."
        ),
    },
    {
        "id": "scene_04",
        "chapter": "II. BÖLÜM • FÜNÛN",
        "title": "Tapduk’un Kapısında Kırk Yıl Düz Odun",
        "subtitle_year": "Nefisle Mücadele ve Olgunlaşma",
        "image_prefix": "scene_04_odun",
        "quote": "Tapduk’un tapusunda,\nKul olduk kapusunda,\nYunus miskin çiğ idik,\nPiştik elhamdülillah.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.06, "endScale": 1.0, "startX": -16, "endX": 20, "startY": 0, "endY": -10},
        "lead_pad": 1.2,
        "tail_pad": 1.3,
        "narration": (
            "İkinci bölüm olan Fünûn, Yunus’un nefsiyle yüzleştiği kırk yıllık dergâh çilesidir. "
            "Tapduk Emre’nin kapısına sığınan Yunus, kırk yıl boyunca ormandan dergâha odun taşır. "
            "Sırtındaki odunların içinde tek bir eğri dal bile bulunmaz. "
            "Şeyhi sırrını sorduğunda o ölümsüz cevabı verir: Sultanım, senin kapından eğri odun bile giremez. "
            "Çiğ giren Yunus, sabır ve doğruluk ocağında yavaş yavaş pişer."
        ),
    },
    {
        "id": "scene_05",
        "chapter": "II. BÖLÜM • FÜNÛN",
        "title": "Dergâhtan Kaçış ve Mağaradaki Sır",
        "subtitle_year": "Şüphe, Dua ve Uyanış",
        "image_prefix": "scene_05_magara",
        "quote": "İlim ilim bilmektir,\nİlim kendin bilmektir.\nSen kendini bilmezsin,\nYa nice okumaktır.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.0, "endScale": 1.09, "startX": -10, "endX": 14, "startY": 8, "endY": -8},
        "lead_pad": 1.2,
        "tail_pad": 1.3,
        "narration": (
            "Bir gün nefsi fısıldar ve Yunus, gönlümün kilidi açılmadı diyerek dergâhtan ayrılır. "
            "Bir dağ mağarasında iki dervişle buluşur. Her gece biri dua eder, önlerine gayptan sofra iner. "
            "Sıra Yunus’a gelince ağlayarak, bunlar kimin hürmetine dua ediyorsa onun hürmetine sofra gönder Allah’ım der. "
            "İki sofra birden iner. Dervişler sırrı açıklar: Biz Tapduk’un kapısındaki Yunus hürmetine dua ediyorduk!"
        ),
    },
    {
        "id": "scene_06",
        "chapter": "II. BÖLÜM • FÜNÛN",
        "title": "Eşikte Vuslat: Bizim Yunus!",
        "subtitle_year": "Kilidin Açıldığı Sabah",
        "image_prefix": "scene_06_esik",
        "quote": "Bir ben vardır bende benden içeri;\nSüleyman kuş dilin bilir dediler,\nSüleyman var Süleyman’dan içeri.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.07, "endScale": 1.0, "startX": 18, "endX": -14, "startY": -6, "endY": 6},
        "lead_pad": 1.2,
        "tail_pad": 1.4,
        "narration": (
            "Gözyaşlarıyla dergâha dönen Yunus, şeyhinin hanımına sığınır ve onun yol göstermesiyle şafak vakti kapı eşiğine uzanır. "
            "Gözleri görmeyen Tapduk Emre sabah dışarı çıkarken ayağı ona takılır: Bu eşikteki kimdir? "
            "Yunus’tur cevabını duyunca kırk yıllık hasreti eriten o söz dökülür: Bizim Yunus mu? "
            "Çok geçmeden Tapduk ona seslenir: Söyle Yunus, vaktin geldi, kilidin açıldı! "
            "Ve Türkçenin en duru nefesi çağlamaya başlar."
        ),
    },
    {
        "id": "scene_07",
        "chapter": "III. BÖLÜM • SÜKÛN",
        "title": "Konya’da Mevlâna ile Gönül Buluşması",
        "subtitle_year": "Anadolu’nun İki Büyük Güneşi",
        "image_prefix": "scene_07_mevlana",
        "quote": "Ete kemiğe büründüm,\nYunus diye göründüm.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.0, "endScale": 1.08, "startX": -18, "endX": 16, "startY": 4, "endY": -6},
        "lead_pad": 1.3,
        "tail_pad": 1.3,
        "narration": (
            "Artık üçüncü menzil olan Sükûn, yani olgunluk ve dinginlik çağıdır. "
            "Anadolu yollarına çıkan Yunus, Konya’da Hazreti Mevlâna ile buluşur. "
            "Mesnevi’den beyitler dinledikten sonra sevgiyle gülümser: "
            "Güzel söylemişsin üstadım, ama biraz uzatmışsın; ben olsam, ete kemiğe büründüm, Yunus diye göründüm derdim. "
            "Anadolu’nun bu iki güneşi, aynı ilahi aşkı asırlara taşır."
        ),
    },
    {
        "id": "scene_08",
        "chapter": "III. BÖLÜM • SÜKÛN",
        "title": "Anadolu’yu Gezen Sevgi ve Barış Ozanı",
        "subtitle_year": "Gönüller Yapmaya Gelen Derviş",
        "image_prefix": "scene_08_anadolu",
        "quote": "Ben gelmedim dava için,\nBenim işim sevi için,\nDost’un evi gönüllerdir,\nGönüller yapmağa geldim.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.08, "endScale": 1.0, "startX": -22, "endX": 22, "startY": -6, "endY": 6},
        "lead_pad": 1.2,
        "tail_pad": 1.3,
        "narration": (
            "Yunus Emre, elinde asası ve arı Türkçesiyle köy köy, diyar diyar Anadolu’yu gezer. "
            "Kavgaların ortasında kibirden arınmayı, yaratılanı Yaradan’dan ötürü hoş görmeyi öğretir. "
            "Yetmiş iki millete bir gözle bakmayan, hakikatte asidir diyerek evrensel bir kardeşlik çağrısı yapar. "
            "Onun sözü saraylara değil, doğrudan insanın yaralı gönlüne şifa olur."
        ),
    },
    {
        "id": "scene_09",
        "chapter": "III. BÖLÜM • SÜKÛN",
        "title": "Molla Kasım ve Ölümsüz Şiirlerin Sırrı",
        "subtitle_year": "Suya, Göğe ve İnsanlığa Kalan Söz",
        "image_prefix": "scene_09_mollakasim",
        "quote": "Derviş Yunus bu sözü\nEğri büğrü söyleme,\nSeni sîgaya çeker\nBir Molla Kasım gelir.",
        "quote_source": "Yunus Emre",
        "ken_burns": {"startScale": 1.0, "endScale": 1.08, "startX": 16, "endX": -18, "startY": 6, "endY": -8},
        "lead_pad": 1.2,
        "tail_pad": 1.3,
        "narration": (
            "Dertli Dolap’ın unutulmaz menkıbelerinden biri de Molla Kasım’dır. "
            "Yunus’un şiirlerini inceleyen katı zahit, anlamadığı bin şiiri yakar, binini ırmağa atar. "
            "Tam elindeki beyitte kendi adını görünce ürperir: Seni sîgaya çeker bir Molla Kasım gelir! "
            "Pişmanlıkla diz çöken Molla Kasım kalan bin şiiri saklar. "
            "O günden beri bini melekler, bini balıklar, kalan bini de insanlar okur."
        ),
    },
    {
        "id": "scene_10",
        "chapter": "FİNAL • VUSLAT VE SONSUZLUK",
        "title": "Ölen Hayvan İmiş, Âşıklar Ölmez",
        "subtitle_year": "Nezihe Araz’ın Dertli Dolap Eserine Saygıyla",
        "image_prefix": "scene_10_sonsuzluk",
        "quote": "Sevelim, sevilelim,\nDünya kimseye kalmaz.\nÖlen hayvan imiş,\nÂşıklar ölmez.",
        "quote_source": "Yunus Emre (1240 – 1320)",
        "ken_burns": {"startScale": 1.06, "endScale": 1.0, "startX": 0, "endX": 0, "startY": 10, "endY": -10},
        "lead_pad": 1.2,
        "tail_pad": 3.4,
        "narration": (
            "Ömrünün son demlerinde Sarıköy’e dönen Yunus, dostlarına huzurla veda eder. "
            "Bugün Anadolu’nun ondan fazla şehrinde Yunus Emre’nin makamı vardır; çünkü milletimiz onu kendi kalbine gömmüştür. "
            "Yedi yüz yıldır dönen o dertli dolap, bize hâlâ aynı hakikati fısıldıyor: "
            "Gelin tanış olalım, işi kolay kılalım; sevelim, sevilelim, dünya kimseye kalmaz."
        ),
    },
]


def get_audio_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def generate_scene_tts(scene: dict, out_mp3: Path):
    communicate = edge_tts.Communicate(
        scene["narration"],
        voice=VOICE,
        rate=RATE,
        pitch=PITCH,
        boundary="SentenceBoundary",
    )
    cues = []
    audio_chunks = bytearray()
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_chunks.extend(chunk["data"])
        elif chunk["type"] in ("SentenceBoundary", "WordBoundary"):
            start_s = chunk["offset"] / 10_000_000.0
            dur_s = chunk["duration"] / 10_000_000.0
            cues.append(
                {
                    "text": chunk["text"].strip(),
                    "start": round(start_s, 3),
                    "end": round(start_s + dur_s, 3),
                }
            )
    out_mp3.write_bytes(bytes(audio_chunks))

    # Break any long sentence cues (>85 chars) into readable 2-line subtitle chunks proportional to char length
    refined_cues = []
    for cue in cues:
        txt = cue["text"]
        if len(txt) <= 88:
            refined_cues.append(cue)
        else:
            # Split near comma/semicolon/colon or middle space
            parts = []
            remaining = txt
            while len(remaining) > 88:
                split_idx = -1
                for sep in ["; ", ": ", ", ", " "]:
                    cand = remaining.rfind(sep, 40, 88)
                    if cand != -1:
                        split_idx = cand + len(sep)
                        break
                if split_idx == -1:
                    split_idx = remaining.find(" ", 60)
                    if split_idx == -1:
                        break
                    split_idx += 1
                parts.append(remaining[:split_idx].strip())
                remaining = remaining[split_idx:].strip()
            if remaining:
                parts.append(remaining)

            total_chars = sum(len(p) for p in parts) or 1
            span = max(0.2, cue["end"] - cue["start"])
            cursor = cue["start"]
            for p in parts:
                p_dur = span * (len(p) / total_chars)
                refined_cues.append(
                    {
                        "text": p,
                        "start": round(cursor, 3),
                        "end": round(cursor + p_dur, 3),
                    }
                )
                cursor += p_dur
    return refined_cues


def generate_ambient_music(duration_sec: float, out_mp3: Path):
    """
    Synthesize a serene, warm Sufi-inspired ambient musical bed (D Hüseyni/Uşşak drone & soft ney-like
    slow modal melodies) without external assets, then polish with warm stereo reverb via ffmpeg.
    """
    sr = 22050
    n_samples = int((duration_sec + 4.0) * sr)
    raw_wav = out_mp3.with_suffix(".raw.wav")

    # D Hüseyni-inspired meditative frequencies (Hz)
    # Drone: D2 (73.42), A2 (110.0), D3 (146.83)
    # Slow breathy ney-like melodic motif notes: A3 (220), B-flat/half-flat (~240), C4 (261.63), D4 (293.66), E4 (329.63), F4 (349.23)
    melody = [
        (293.66, 6.0),
        (329.63, 4.5),
        (293.66, 5.5),
        (261.63, 5.0),
        (241.00, 4.5),
        (220.00, 7.0),
        (0.0, 3.5),
        (220.00, 4.5),
        (261.63, 4.5),
        (293.66, 6.0),
        (349.23, 5.0),
        (329.63, 5.0),
        (293.66, 7.5),
        (0.0, 4.0),
    ]
    cycle_len = sum(d for _, d in melody)

    buf = bytearray(n_samples * 2)
    two_pi = 2.0 * math.pi

    for i in range(n_samples):
        t = i / sr

        # Slow breathing LFO for organic drone
        breath = 0.72 + 0.28 * math.sin(two_pi * 0.065 * t)
        swell = 0.8 + 0.2 * math.sin(two_pi * 0.025 * t + 1.1)

        # Warm tanbur-like low drone (D2 + A2 + soft D3)
        drone = (
            0.24 * math.sin(two_pi * 73.42 * t)
            + 0.10 * math.sin(two_pi * 146.83 * t + 0.4)
            + 0.14 * math.sin(two_pi * 110.00 * t + 0.9) * swell
            + 0.05 * math.sin(two_pi * 220.00 * t + 1.6) * breath
        )

        # Gentle modal ney-like melodic voice
        ct = t % cycle_len
        acc = 0.0
        note_freq = 0.0
        note_pos = 0.0
        note_dur = 1.0
        for f, d in melody:
            if ct < acc + d:
                note_freq = f
                note_pos = ct - acc
                note_dur = d
                break
            acc += d

        ney = 0.0
        if note_freq > 0.0:
            # Smooth bell-shaped envelope per phrase note
            attack = min(1.0, note_pos / 1.4)
            release = min(1.0, (note_dur - note_pos) / 1.6)
            env = (math.sin(attack * math.pi * 0.5) ** 2) * (math.sin(release * math.pi * 0.5) ** 2)
            # Subtle warm vibrato
            vib = 1.0 + 0.0035 * math.sin(two_pi * 4.2 * t)
            nf = note_freq * vib
            # Fundamental + soft 2nd & 3rd breathy harmonic
            ney = env * (
                0.15 * math.sin(two_pi * nf * t)
                + 0.045 * math.sin(two_pi * 2.0 * nf * t + 0.3)
                + 0.015 * math.sin(two_pi * 3.0 * nf * t + 0.7)
            )

        # Master fade in/out
        fade_in = min(1.0, t / 3.0)
        fade_out = min(1.0, max(0.0, (duration_sec + 3.0 - t) / 4.0))
        val = (drone * breath + ney) * fade_in * fade_out * 0.65
        val = max(-0.98, min(0.98, val))
        struct.pack_into("<h", buf, i * 2, int(val * 32767))

    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf)

    # Apply warm low-pass, gentle acoustic echo/reverb, stereo widening via ffmpeg
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_wav),
            "-af",
            "lowpass=f=1600,aecho=0.8:0.88:180|340:0.35|0.22,stereotools=mlev=0.95,volume=0.85",
            "-ar",
            "44100",
            "-ac",
            "2",
            "-b:a",
            "160k",
            str(out_mp3),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    raw_wav.unlink(missing_ok=True)


async def main():
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    fps = 24
    transition_frames = 20  # smooth crossfade
    output_scenes = []
    total_audio_sec = 0.0

    for idx, sc in enumerate(SCENES, start=1):
        # Copy artwork
        matches = sorted(glob.glob(str(ARTIFACTS_DIR / f"{sc['image_prefix']}_*.jpg")))
        if not matches:
            raise FileNotFoundError(f"Missing generated image for {sc['image_prefix']}")
        src_img = Path(matches[-1])
        dst_img = IMAGES_DIR / f"{sc['id']}.jpg"
        shutil.copy2(src_img, dst_img)

        # Generate Turkish neural TTS audio + synced captions
        audio_path = AUDIO_DIR / f"{sc['id']}.mp3"
        print(f"[{idx:02d}/10] Generating TTS for {sc['id']}: {sc['title']}...")
        cues = await generate_scene_tts(sc, audio_path)
        audio_dur = get_audio_duration(audio_path)

        lead_pad = sc["lead_pad"]
        tail_pad = sc["tail_pad"]
        scene_dur_sec = lead_pad + audio_dur + tail_pad
        duration_frames = int(round(scene_dur_sec * fps))

        # Offset subtitle cues by lead_pad
        shifted_cues = [
            {
                "text": c["text"],
                "startFrame": int(round((c["start"] + lead_pad) * fps)),
                "endFrame": int(round((c["end"] + lead_pad) * fps)),
            }
            for c in cues
        ]

        output_scenes.append(
            {
                "id": sc["id"],
                "index": idx,
                "chapter": sc["chapter"],
                "title": sc["title"],
                "subtitleYear": sc["subtitle_year"],
                "image": f"images/{sc['id']}.jpg",
                "audio": f"audio/{sc['id']}.mp3",
                "quote": sc["quote"],
                "quoteSource": sc["quote_source"],
                "kenBurns": sc["ken_burns"],
                "audioStartFrame": int(round(lead_pad * fps)),
                "audioDurationSec": round(audio_dur, 3),
                "durationInFrames": duration_frames,
                "durationSec": round(scene_dur_sec, 3),
                "captions": shifted_cues,
            }
        )
        total_audio_sec += scene_dur_sec
        print(f"       -> audio={audio_dur:.2f}s, scene={scene_dur_sec:.2f}s ({duration_frames} frames), cues={len(shifted_cues)}")

    # Total duration considering transitions between scenes
    num_transitions = len(output_scenes) - 1
    total_frames = sum(s["durationInFrames"] for s in output_scenes) - num_transitions * transition_frames
    total_sec = total_frames / fps
    print(f"\nRaw total duration: {total_sec:.2f}s ({total_sec/60:.2f} min), {total_frames} frames")

    # Fine-tune lead/tail padding slightly if needed to land very close to 300s (5:00)
    target_frames = 300 * fps  # 9000 frames = 5:00 exact
    diff_frames = target_frames - total_frames
    if abs(diff_frames) <= 900:  # within ±30s, gently distribute breathing pauses across scenes
        per_scene = diff_frames // len(output_scenes)
        rem = diff_frames % len(output_scenes)
        for i, s in enumerate(output_scenes):
            delta = per_scene + (1 if i < rem else 0)
            # Make sure we don't cut into narration!
            min_frames = s["audioStartFrame"] + int(math.ceil(s["audioDurationSec"] * fps)) + 15
            new_dur = max(min_frames, s["durationInFrames"] + delta)
            s["durationInFrames"] = new_dur
            s["durationSec"] = round(new_dur / fps, 3)

        total_frames = sum(s["durationInFrames"] for s in output_scenes) - num_transitions * transition_frames
        total_sec = total_frames / fps
        print(f"Calibrated total duration: {total_sec:.2f}s ({int(total_sec//60)}:{int(total_sec%60):02d}), {total_frames} frames")

    # Generate ambient Sufi music bed matching exact total duration
    music_path = AUDIO_DIR / "ambient_music.mp3"
    print(f"Synthesizing Sufi ambient musical bed ({total_sec:.1f}s)...")
    generate_ambient_music(total_sec, music_path)
    print(f"Saved ambient music: {music_path} ({get_audio_duration(music_path):.2f}s)")

    manifest = {
        "fps": fps,
        "width": 1920,
        "height": 1080,
        "transitionFrames": transition_frames,
        "totalFrames": total_frames,
        "totalDurationSec": round(total_sec, 3),
        "musicFile": "audio/ambient_music.mp3",
        "scenes": output_scenes,
    }

    manifest_path = DATA_DIR / "scenes.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote manifest: {manifest_path}")


if __name__ == "__main__":
    asyncio.run(main())
