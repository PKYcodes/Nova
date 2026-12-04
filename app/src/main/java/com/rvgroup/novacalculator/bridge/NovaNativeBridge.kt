package com.rvgroup.novacalculator.bridge

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import com.rvgroup.novacalculator.BuildConfig
import com.rvgroup.novacalculator.MainActivity
import com.rvgroup.novacalculator.util.HapticHelper
import com.rvgroup.novacalculator.util.ShareHelper
import com.rvgroup.novacalculator.util.SpeechHelper
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Native Android <-> WebView Bridge for Nova Calculator
 * Branding: RV Group LTD | ♥️ BY PANKAJ
 */
class NovaNativeBridge(
    private val context: Context,
    private val hapticHelper: HapticHelper,
    private val speechHelper: SpeechHelper
) {
    private val mainHandler = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun vibrate(spec: String) {
        hapticHelper.vibratePattern(spec)
    }

    @JavascriptInterface
    fun speak(text: String, lang: String) {
        speechHelper.speak(text, lang)
    }

    @JavascriptInterface
    fun speakWithFallback(primaryText: String, fallbackLatinText: String, lang: String) {
        speechHelper.speakWithFallback(primaryText, fallbackLatinText, lang)
    }

    @JavascriptInterface
    fun copyToClipboard(text: String) {
        mainHandler.post {
            try {
                val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                cm?.setPrimaryClip(ClipData.newPlainText("Nova Calculator", text))
            } catch (_: Exception) {}
        }
    }

    @JavascriptInterface
    fun readClipboard(): String {
        if (Looper.myLooper() == Looper.getMainLooper()) {
            return readClipboardInternal()
        }
        var result = ""
        val latch = CountDownLatch(1)
        mainHandler.post {
            try {
                result = readClipboardInternal()
            } finally {
                latch.countDown()
            }
        }
        try {
            latch.await(300, TimeUnit.MILLISECONDS)
        } catch (_: InterruptedException) {}
        return result
    }

    private fun readClipboardInternal(): String {
        return try {
            val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            val clip = cm?.primaryClip
            if (clip != null && clip.itemCount > 0) {
                clip.getItemAt(0)?.coerceToText(context)?.toString() ?: ""
            } else {
                ""
            }
        } catch (_: Exception) {
            ""
        }
    }

    @JavascriptInterface
    fun shareImage(dataUrl: String, title: String, caption: String) {
        mainHandler.post {
            ShareHelper.shareCalculationImage(context, dataUrl, title, caption)
        }
    }

    @JavascriptInterface
    fun shareWhatsApp(dataUrl: String, caption: String) {
        mainHandler.post {
            ShareHelper.shareToPlatform(context, "whatsapp", dataUrl, caption)
        }
    }

    @JavascriptInterface
    fun shareToPlatform(platform: String, dataUrl: String, caption: String) {
        mainHandler.post {
            ShareHelper.shareToPlatform(context, platform, dataUrl, caption)
        }
    }

    @JavascriptInterface
    fun exportHistoryText(filename: String, content: String) {
        mainHandler.post {
            ShareHelper.exportHistoryTextFile(context, filename, content)
        }
    }

    @JavascriptInterface
    fun getBrandSignature(): String = "RV Group LTD | ♥️ BY PANKAJ"

    @JavascriptInterface
    fun openExternalUrl(url: String) {
        val parsed = try {
            Uri.parse(url.trim())
        } catch (_: Exception) {
            return
        }
        val scheme = parsed.scheme?.lowercase() ?: return
        if (scheme != "https" && scheme != "http") return

        mainHandler.post {
            try {
                val intent = Intent(Intent.ACTION_VIEW, parsed).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (_: Exception) {}
        }
    }

    @JavascriptInterface
    fun setSystemBarColor(colorHex: String) {
        if (!colorHex.matches(Regex("^#[0-9a-fA-F]{6}$"))) return
        mainHandler.post {
            (context as? MainActivity)?.applySystemBarColor(colorHex)
        }
    }

    @JavascriptInterface
    fun getAppVersion(): String = BuildConfig.VERSION_NAME
}
