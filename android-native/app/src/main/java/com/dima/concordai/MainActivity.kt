package com.dima.concordai

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.graphics.drawable.GradientDrawable
import android.widget.*
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private val worker = Executors.newSingleThreadExecutor()
    private val concordApi = "https://concord-ai-api.dvoltty.workers.dev"
    private val dimaOneApi = "https://dima-one-auth.dvoltty.workers.dev"
    private val prefs by lazy { getSharedPreferences("concord_native", Context.MODE_PRIVATE) }
    private lateinit var root: LinearLayout
    private lateinit var messages: LinearLayout
    private lateinit var chatScroll: ScrollView
    private lateinit var composer: EditText
    private lateinit var sendButton: Button
    private lateinit var authNotice: TextView
    private var concordToken = ""
    private var conversationId: String? = null
    private var registerMode = false
    private var pendingImageDataUrl: String? = null
    private var pendingImageName = ""
    private var pendingImageBitmap: Bitmap? = null
    private var pendingPdfText = ""
    private val transcript = mutableListOf<String>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(9, 20, 38)
        window.navigationBarColor = Color.rgb(9, 20, 38)
        window.setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(Color.rgb(244,247,251)) }
        concordToken = prefs.getString("concord_token", "") ?: ""
        if (concordToken.isNotBlank()) showChat() else showAuth()
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()
    private fun rounded(color: Int, radius: Int = 16): GradientDrawable =
        GradientDrawable().apply { setColor(color); cornerRadius = dp(radius).toFloat() }
    private fun label(value: String, size: Float = 14f, color: Int = Color.rgb(28,43,64), bold: Boolean = false): TextView =
        TextView(this).apply { text = value; textSize = size; setTextColor(color); if (bold) setTypeface(typeface, Typeface.BOLD) }
    private fun actionButton(value: String, primary: Boolean = false): Button =
        Button(this).apply {
            text = value; isAllCaps = false; textSize = 14f
            setTextColor(if (primary) Color.WHITE else Color.rgb(34,61,99))
            background = rounded(if (primary) Color.rgb(48,111,231) else Color.rgb(229,237,249), 12)
            minHeight = dp(46); minimumHeight = dp(46)
        }
    private fun field(hintText: String, password: Boolean = false): EditText =
        EditText(this).apply {
            hint = hintText; textSize = 15f; setSingleLine(true); setPadding(dp(14), dp(10), dp(14), dp(10))
            background = rounded(Color.WHITE, 12)
            inputType = if (password) android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD
                        else android.text.InputType.TYPE_CLASS_TEXT
        }
    private fun pageTitle(title: String, subtitle: String): LinearLayout =
        LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setPadding(dp(22), dp(22), dp(22), dp(18)); setBackgroundColor(Color.rgb(9,20,38))
            addView(label(title, 25f, Color.WHITE, true))
            addView(label(subtitle, 12f, Color.rgb(195,211,234)))
        }

    private fun showAuth() {
        root.removeAllViews()
        val scroll = ScrollView(this)
        val body = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(22), dp(26), dp(22), dp(28)) }
        body.addView(pageTitle("CONCORD AI", "DIMA — De Immaculate Model Academy"))
        val card = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(18), dp(20), dp(18), dp(20)); background = rounded(Color.WHITE, 18) }
        val gap = LinearLayout.LayoutParams(-1, dp(12))
        card.addView(label(if (registerMode) "Create your account" else "Welcome back", 22f, Color.rgb(20,39,67), true))
        card.addView(label("Sign in securely with your DIMA ONE account.", 13f, Color.rgb(100,116,139)))
        val name = field("Full name").apply { visibility = if (registerMode) View.VISIBLE else View.GONE }
        val email = field("Email address").apply { inputType = android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS }
        val password = field("Password", true)
        listOf(name, email, password).forEach { card.addView(it, gap) }
        authNotice = label("", 12f, Color.rgb(190,55,55)); card.addView(authNotice, gap)
        val submit = actionButton(if (registerMode) "Create account" else "Sign in", true); card.addView(submit, gap)
        val toggle = TextView(this).apply {
            text = if (registerMode) "Already have an account? Sign in" else "New to DIMA? Create an account"
            textSize = 13f; gravity = Gravity.CENTER; setTextColor(Color.rgb(43,104,205)); setPadding(0, dp(18), 0, dp(8))
        }
        card.addView(toggle)
        toggle.setOnClickListener { registerMode = !registerMode; showAuth() }
        submit.setOnClickListener {
            val n = name.text.toString().trim(); val e = email.text.toString().trim(); val p = password.text.toString()
            if (e.isBlank() || p.isBlank() || (registerMode && n.length < 2)) authNotice.text = "Please complete the required fields."
            else {
                submit.isEnabled = false; authNotice.setTextColor(Color.rgb(75,103,145)); authNotice.text = "Connecting securely to DIMA ONE…"
                authenticate(n, e, p, registerMode) { ok, message ->
                    submit.isEnabled = true; authNotice.setTextColor(if (ok) Color.rgb(20,130,85) else Color.rgb(190,55,55)); authNotice.text = message
                    if (ok) showChat()
                }
            }
        }
        body.addView(card, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(22) })
        body.addView(label("Your CONCORD AI account uses DIMA ONE identity. Sign-in stays inside this app.", 12f, Color.rgb(100,116,139)).apply { setPadding(dp(6), dp(18), dp(6), 0) })
        scroll.addView(body); root.addView(scroll); setContentView(root)
    }

    private fun authenticate(name: String, email: String, password: String, create: Boolean, done: (Boolean, String) -> Unit) {
        worker.execute {
            try {
                val payload = JSONObject().put("email", email).put("password", password).put("rememberMe", true)
                if (create) payload.put("fullName", name)
                val account = requestJson(dimaOneApi + if (create) "/api/register" else "/api/login", payload, null)
                val dimaToken = account.optString("sessionToken")
                if (dimaToken.isBlank()) throw Exception("DIMA ONE did not return a sign-in session.")
                val sso = requestJson(concordApi + "/api/auth/sso", JSONObject().put("dimaOneAccessToken", dimaToken), null)
                concordToken = sso.optString("token")
                if (concordToken.isBlank()) throw Exception("CONCORD AI could not finish account sign-in.")
                prefs.edit().putString("concord_token", concordToken).apply()
                runOnUiThread { done(true, "Signed in successfully.") }
            } catch (e: Exception) { runOnUiThread { done(false, e.message ?: "Sign-in failed. Please try again.") } }
        }
    }

    private fun showChat() {
        root.removeAllViews()
        val header = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(16), dp(14), dp(12), dp(14)); setBackgroundColor(Color.rgb(9,20,38)) }
        val brand = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        brand.addView(label("CONCORD AI", 19f, Color.WHITE, true))
        brand.addView(label("DIMA — De Immaculate Model Academy", 10f, Color.rgb(193,210,234)))
        header.addView(brand, LinearLayout.LayoutParams(0, -2, 1f))
        val export = actionButton("PDF"); header.addView(export, LinearLayout.LayoutParams(dp(62), dp(42)))
        export.setOnClickListener { createPdf(transcript.joinToString("\n\n")) }
        val logout = actionButton("Log out"); header.addView(logout, LinearLayout.LayoutParams(dp(82), dp(42)).apply { leftMargin = dp(7) })
        logout.setOnClickListener { prefs.edit().remove("concord_token").apply(); concordToken = ""; conversationId = null; transcript.clear(); showAuth() }
        root.addView(header)
        chatScroll = ScrollView(this).apply { isFillViewport = true; setPadding(dp(12), dp(12), dp(12), dp(12)) }
        messages = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }; chatScroll.addView(messages)
        root.addView(chatScroll, LinearLayout.LayoutParams(-1, 0, 1f))
        if (transcript.isEmpty()) appendBubble("CONCORD AI", "Hello! I’m your learning assistant. DIMA stands for De Immaculate Model Academy. Ask me a question, attach an image, or ask me to create a study PDF.", null, true)
        val tools = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(10), dp(8), dp(10), dp(8)); setBackgroundColor(Color.WHITE) }
        val attach = actionButton("＋"); tools.addView(attach, LinearLayout.LayoutParams(dp(48), dp(48)))
        attach.setOnClickListener {
            val intent = Intent(Intent.ACTION_GET_CONTENT).apply { type = "image/*"; addCategory(Intent.CATEGORY_OPENABLE) }
            startActivityForResult(Intent.createChooser(intent, "Choose an image"), 1001)
        }
        composer = EditText(this).apply {
            hint = "Message CONCORD AI…"; textSize = 14f; minLines = 1; maxLines = 4; setPadding(dp(12), dp(8), dp(12), dp(8))
            background = rounded(Color.rgb(243,246,251), 14); imeOptions = EditorInfo.IME_ACTION_SEND
        }
        tools.addView(composer, LinearLayout.LayoutParams(0, dp(48), 1f).apply { leftMargin = dp(7); rightMargin = dp(7) })
        sendButton = actionButton("Send", true); tools.addView(sendButton, LinearLayout.LayoutParams(dp(72), dp(48)))
        sendButton.setOnClickListener { sendMessage() }
        composer.setOnEditorActionListener { _, actionId, _ -> if (actionId == EditorInfo.IME_ACTION_SEND) { sendMessage(); true } else false }
        root.addView(tools); setContentView(root); chatScroll.post { chatScroll.fullScroll(View.FOCUS_DOWN) }
    }

    private fun appendBubble(who: String, text: String, image: Bitmap?, assistant: Boolean) {
        val wrap = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setPadding(dp(14), dp(12), dp(14), dp(12))
            background = rounded(if (assistant) Color.WHITE else Color.rgb(225,237,255), 16)
        }
        wrap.addView(label(who, 10f, if (assistant) Color.rgb(53,104,190) else Color.rgb(42,78,135), true))
        val imageRegex = Regex("!\\[[^]]*]\\((https://[^)]+)\\)")
        val imageUrls = imageRegex.findAll(text).map { it.groupValues[1] }.toList()
        val readable = imageRegex.replace(text, "").trim()
        if (readable.isNotBlank()) wrap.addView(label(readable, 14f, Color.rgb(30,43,62)).apply { setPadding(0, dp(7), 0, dp(2)) })
        if (image != null) addBitmap(wrap, image)
        if (imageUrls.isNotEmpty()) imageUrls.forEach { loadRemoteImage(it, wrap) }
        if (assistant && text.isNotBlank()) {
            val pdf = actionButton("Download this answer as PDF")
            wrap.addView(pdf, LinearLayout.LayoutParams(-2, dp(42)).apply { topMargin = dp(9) })
            pdf.setOnClickListener { createPdf(text) }
        }
        messages.addView(wrap, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) })
        chatScroll.post { chatScroll.fullScroll(View.FOCUS_DOWN) }
    }

    private fun addBitmap(parent: LinearLayout, bitmap: Bitmap) {
        val image = ImageView(this).apply { setImageBitmap(bitmap); adjustViewBounds = true; scaleType = ImageView.ScaleType.FIT_CENTER; maxHeight = dp(260) }
        parent.addView(image, LinearLayout.LayoutParams(-1, dp(230)).apply { topMargin = dp(8) })
    }

    private fun loadRemoteImage(address: String, parent: LinearLayout) {
        worker.execute {
            try {
                val connection = URL(address).openConnection() as HttpURLConnection
                connection.connectTimeout = 10000; connection.readTimeout = 15000; connection.instanceFollowRedirects = true
                connection.setRequestProperty("Accept", "image/*"); connection.connect()
                if (connection.responseCode in 200..299 && connection.contentLengthLong < 5_000_000) {
                    val bitmap = connection.inputStream.use { BitmapFactory.decodeStream(it) }
                    if (bitmap != null) runOnUiThread { addBitmap(parent, bitmap) }
                }
                connection.disconnect()
            } catch (_: Exception) { }
        }
    }

    private fun sendMessage() {
        val message = composer.text.toString().trim(); val imageData = pendingImageDataUrl
        if (message.isBlank() && imageData == null) return
        val displayText = message.ifBlank { "Please analyse this image." }
        val imageBitmap = pendingImageBitmap; val imageName = pendingImageName
        composer.setText(""); pendingImageDataUrl = null; pendingImageBitmap = null; pendingImageName = ""
        appendBubble("YOU", displayText, imageBitmap, false); transcript.add("YOU: $displayText")
        sendButton.isEnabled = false; sendButton.text = "…"
        worker.execute {
            try {
                val body = JSONObject().put("message", displayText).put("level", "examination-focused").put("mode", "general")
                    .put("conversationId", conversationId ?: JSONObject.NULL)
                if (imageData != null) body.put("image", JSONObject().put("dataUrl", imageData).put("name", imageName))
                val result = requestJson(concordApi + "/api/chat", body, concordToken)
                val answer = result.optString("answer")
                if (answer.isBlank()) throw Exception("No answer was returned.")
                val returnedConversationId = result.optString("conversationId"); if (returnedConversationId.isNotBlank()) conversationId = returnedConversationId
                runOnUiThread {
                    appendBubble("CONCORD AI", answer, null, true); transcript.add("CONCORD AI: $answer")
                    sendButton.isEnabled = true; sendButton.text = "Send"
                }
            } catch (_: Exception) {
                runOnUiThread {
                    appendBubble("CONCORD AI", "I couldn’t complete that reply. Please check your connection and try again.", null, true)
                    sendButton.isEnabled = true; sendButton.text = "Send"
                }
            }
        }
    }

    private fun requestJson(address: String, body: JSONObject, bearer: String?): JSONObject {
        val connection = URL(address).openConnection() as HttpURLConnection
        connection.requestMethod = "POST"; connection.connectTimeout = 15000; connection.readTimeout = 70000; connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json; charset=utf-8"); connection.setRequestProperty("Accept", "application/json")
        if (!bearer.isNullOrBlank()) connection.setRequestProperty("Authorization", "Bearer $bearer")
        connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val response = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: "{}"
        connection.disconnect()
        val json = try { JSONObject(response) } catch (_: Exception) { JSONObject() }
        if (status !in 200..299) throw Exception(json.optString("error").ifBlank { "Request failed. Please try again." })
        return json
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (resultCode != RESULT_OK || data?.data == null) return
        val uri = data.data!!
        if (requestCode == 1001) {
            try {
                val mime = contentResolver.getType(uri) ?: "image/jpeg"
                if (mime !in listOf("image/png", "image/jpeg", "image/webp")) throw Exception("Choose a PNG, JPG or WebP image.")
                val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: throw Exception("Could not read the selected image.")
                if (bytes.size > 12 * 1024 * 1024) throw Exception("Choose an image smaller than 12 MB.")
                pendingImageDataUrl = "data:$mime;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP)
                pendingImageName = uri.lastPathSegment ?: "image"; pendingImageBitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                Toast.makeText(this, "Image attached. Add a question and press Send.", Toast.LENGTH_LONG).show()
            } catch (e: Exception) { Toast.makeText(this, e.message ?: "Image attachment failed.", Toast.LENGTH_LONG).show() }
        } else if (requestCode == 1002) {
            try {
                contentResolver.openOutputStream(uri)?.use { out -> writePdf(out, pendingPdfText) }
                Toast.makeText(this, "PDF saved successfully.", Toast.LENGTH_LONG).show()
            } catch (_: Exception) { Toast.makeText(this, "Could not save the PDF. Please try again.", Toast.LENGTH_LONG).show() }
        }
    }

    private fun createPdf(text: String) {
        if (text.isBlank()) { Toast.makeText(this, "There is no conversation to export yet.", Toast.LENGTH_SHORT).show(); return }
        pendingPdfText = text
        val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE); type = "application/pdf"
            putExtra(Intent.EXTRA_TITLE, "CONCORD-AI-" + System.currentTimeMillis() + ".pdf")
        }
        startActivityForResult(intent, 1002)
    }

    private fun writePdf(output: java.io.OutputStream, content: String) {
        val document = PdfDocument(); val pageWidth = 595; val pageHeight = 842; val margin = 46
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(35,48,68); textSize = 11f; typeface = Typeface.create("sans-serif", Typeface.NORMAL) }
        val heading = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(20,49,88); textSize = 19f; typeface = Typeface.create("sans-serif", Typeface.BOLD) }
        var pageNumber = 1
        var page = document.startPage(PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create())
        var canvas = page.canvas
        canvas.drawText("CONCORD AI", margin.toFloat(), 45f, heading)
        paint.textSize = 9f; paint.color = Color.rgb(105,120,140)
        canvas.drawText("DIMA — De Immaculate Model Academy", margin.toFloat(), 64f, paint)
        paint.textSize = 11f; paint.color = Color.rgb(35,48,68)
        var y = 94f; val maxWidth = (pageWidth - margin * 2).toFloat()
        fun newPage() {
            document.finishPage(page); pageNumber++
            page = document.startPage(PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create())
            canvas = page.canvas; y = 54f
        }
        for (paragraph in content.replace("\r", "").split("\n")) {
            if (paragraph.isBlank()) { y += 9f; continue }
            var remaining = paragraph.replace("**", "").replace("`", "")
            while (remaining.isNotEmpty()) {
                if (y > pageHeight - 50) newPage()
                val count = paint.breakText(remaining, true, maxWidth, null).coerceAtLeast(1)
                canvas.drawText(remaining.substring(0, count), margin.toFloat(), y, paint)
                remaining = remaining.substring(count).trimStart(); y += 17f
            }
        }
        document.finishPage(page); document.writeTo(output); document.close()
    }

    override fun onDestroy() { worker.shutdown(); super.onDestroy() }
}
