package com.dima.concordai;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.text.InputType;
import android.animation.ObjectAnimator;
import android.view.animation.DecelerateInterpolator;
import android.widget.*;
import android.util.Base64;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import org.json.JSONObject;
import org.json.JSONArray;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String API="https://concord-ai-api.dvoltty.workers.dev/api";
    private static final String ID_API="https://dima-one-auth.dvoltty.workers.dev";
    private static final String REDIRECT="https://dvoltty.github.io/concord-ai-by-dima/";
    private static final int NAVY=Color.rgb(8,13,25), PANEL=Color.rgb(17,26,45), BLUE=Color.rgb(57,120,246), WHITE=Color.WHITE, MUTED=Color.rgb(165,180,205);
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final Handler handler=new Handler();
    private SharedPreferences prefs;
    private LinearLayout root,content,messages;
    private EditText composer;
    private ScrollView messageScroll;
    private String token="",currentView="Home";
    private boolean sending=false;
    private String pendingImageDataUrl="";
    private static final int PICK_IMAGE=7314;

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().setStatusBarColor(NAVY);getWindow().setNavigationBarColor(NAVY);
        prefs=getSharedPreferences("concord",MODE_PRIVATE);token=prefs.getString("token","");
        showSplash();
    }
    private int dp(float v){return (int)(v*getResources().getDisplayMetrics().density+0.5f);}
    private GradientDrawable bg(int color,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
    private LinearLayout column(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.VERTICAL);return l;}
    private LinearLayout row(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.HORIZONTAL);l.setGravity(Gravity.CENTER_VERTICAL);return l;}
    private TextView text(String s,int size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return t;}
    private void showSplash(){
        LinearLayout splash=column();splash.setGravity(Gravity.CENTER);splash.setBackgroundColor(NAVY);
        TextView mark=text("C",58,WHITE,true);mark.setGravity(Gravity.CENTER);mark.setBackground(bg(BLUE,28));splash.addView(mark,new LinearLayout.LayoutParams(dp(104),dp(104)));
        TextView name=text("CONCORD AI",25,WHITE,true);name.setGravity(Gravity.CENTER);name.setPadding(0,dp(22),0,dp(5));splash.addView(name);
        TextView tagline=text("THINK SMARTER  ·  LEARN FASTER",10,MUTED,true);tagline.setGravity(Gravity.CENTER);splash.addView(tagline);
        ProgressBar progress=new ProgressBar(this);progress.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(BLUE));LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(dp(40),dp(40));pp.topMargin=dp(28);splash.addView(progress,pp);
        setContentView(splash);
        ObjectAnimator scale=ObjectAnimator.ofFloat(mark,"scaleX",0.72f,1.08f,1f);scale.setDuration(900);scale.setInterpolator(new DecelerateInterpolator());scale.start();
        ObjectAnimator scaleY=ObjectAnimator.ofFloat(mark,"scaleY",0.72f,1.08f,1f);scaleY.setDuration(900);scaleY.start();
        ObjectAnimator alpha=ObjectAnimator.ofFloat(name,"alpha",0f,1f);alpha.setStartDelay(220);alpha.setDuration(650);alpha.start();
        handler.postDelayed(()->{if(token.isEmpty())showHome();else showDashboard();},1550);
    }
    private void base(String title){
        currentView=title;root=column();root.setBackgroundColor(NAVY);setContentView(root);
        TextView brand=text("✦  CONCORD AI",20,WHITE,true);brand.setGravity(Gravity.CENTER);brand.setIncludeFontPadding(true);brand.setPadding(dp(12),dp(25),dp(12),dp(25));LinearLayout.LayoutParams brandParams=new LinearLayout.LayoutParams(-1,dp(78));brandParams.gravity=Gravity.CENTER_HORIZONTAL;root.addView(brand,brandParams);
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);content=column();content.setPadding(dp(18),dp(14),dp(18),dp(20));scroll.addView(content);androidx.swiperefreshlayout.widget.SwipeRefreshLayout pull=new androidx.swiperefreshlayout.widget.SwipeRefreshLayout(this);pull.setColorSchemeColors(BLUE);pull.addView(scroll);pull.setOnRefreshListener(()->{pull.setRefreshing(false);refreshCurrentScreen();});root.addView(pull,new LinearLayout.LayoutParams(-1,0,1));
        addBottomNav();
    }
    private void addBottomNav(){
        LinearLayout nav=row();nav.setGravity(Gravity.CENTER);nav.setPadding(dp(3),dp(6),dp(3),dp(6));nav.setBackgroundColor(PANEL);
        String[][] items={{"Home","⌂"},{"Chat","✧"},{"Teach","▤"},{"Search","⌕"},{"History","◷"},{"Profile","●"}};
        for(String[] item:items){TextView b=text(item[1]+"\n"+item[0],10,item[0].equals(currentView)?WHITE:MUTED,true);b.setGravity(Gravity.CENTER);b.setPadding(dp(2),dp(8),dp(2),dp(8));nav.addView(b,new LinearLayout.LayoutParams(0,-2,1));b.setOnClickListener(v->{switch(item[0]){case "Home":showDashboard();break;case "Chat":showChat(null);break;case "Teach":showTeach();break;case "Search":showSearch();break;case "History":showHistory();break;case "Profile":showProfile();break;}});}
        root.addView(nav,new LinearLayout.LayoutParams(-1,-2));
    }
    private void heading(String h,String sub){TextView a=text(h,26,WHITE,true);content.addView(a);TextView b=text(sub,14,MUTED,false);b.setPadding(0,dp(7),0,dp(18));content.addView(b);}
    private void button(String label,Runnable action){TextView b=text(label,14,WHITE,true);b.setGravity(Gravity.CENTER);b.setPadding(dp(16),dp(15),dp(16),dp(15));b.setBackground(bg(BLUE,14));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(10);content.addView(b,p);b.setOnClickListener(v->action.run());}
    private void tile(String icon,String title,String desc,Runnable action){LinearLayout card=column();card.setPadding(dp(16),dp(15),dp(16),dp(15));card.setBackground(bg(PANEL,16));TextView h=text(icon+"  "+title,16,WHITE,true);card.addView(h);TextView d=text(desc,12,MUTED,false);d.setPadding(0,dp(6),0,0);card.addView(d);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(11);content.addView(card,p);card.setOnClickListener(v->action.run());}
    private void refreshCurrentScreen(){switch(currentView){case "Chat":showChat(null);break;case "Teach":showTeach();break;case "Search":showSearch();break;case "History":showHistory();break;case "Profile":showProfile();break;default:if(token.isEmpty())showHome();else showDashboard();}}
    private void showHome(){base("Home");heading("Think smarter.\nLearn faster.","Your AI learning and productivity companion from De Immaculate Model Academy (DIMA).");tile("✧","Ask CONCORD","Get explanations, ideas and step-by-step help.",()->showChat(null));tile("▤","Teach me a topic","Learn a subject at your own pace.",()->showTeach());tile("⌕","AI Search","Ask questions and explore any topic.",()->showSearch());button(token.isEmpty()?"Sign in or create account":"Open my dashboard",()->{if(token.isEmpty())showAuth(false);else showDashboard();});}
    private void showDashboard(){base("Home");heading("Welcome to CONCORD","Your learning workspace is ready.");tile("✧","Start a conversation","Ask anything and get helpful answers.",()->showChat(null));tile("▤","Teach me a topic","Break difficult topics into simple lessons.",()->showTeach());tile("⌕","Search with AI","Explore facts, concepts and explanations.",()->showSearch());tile("📖","Dictionary","Definitions, pronunciation, examples and synonyms.",()->showDictionary());tile("◷","Conversation history","Continue a previous conversation.",()->showHistory());tile("●","My profile","Edit your name and learning focus.",()->showProfile());if(token.isEmpty())button("Sign in to save chats",()->showAuth(false));else button("Sign out",()->{token="";prefs.edit().remove("token").apply();showHome();});}

    private void showDictionary(){base("Dictionary");heading("Word lookup","Search English definitions, pronunciation, examples and synonyms.");EditText word=edit("Enter an English word");content.addView(word,fieldParams());TextView output=text("",14,WHITE,false);output.setPadding(0,dp(12),0,dp(12));content.addView(output);button("Look up word",()->{String w=word.getText().toString().trim();if(!w.matches("[A-Za-z][A-Za-z'-]{0,49}")){word.setError("Enter a valid word");return;}output.setText("Looking up "+w+"…");worker.execute(()->{try{HttpURLConnection c=(HttpURLConnection)new URL("https://api.dictionaryapi.dev/api/v2/entries/en/"+java.net.URLEncoder.encode(w,"UTF-8")).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);int code=c.getResponseCode();InputStream in=code<400?c.getInputStream():c.getErrorStream();ByteArrayOutputStream b=new ByteArrayOutputStream();if(in!=null){byte[] buf=new byte[2048];int n;while((n=in.read(buf))>0)b.write(buf,0,n);in.close();}c.disconnect();if(code>=400)throw new Exception("No dictionary entry found.");JSONArray entries=new JSONArray(b.toString("UTF-8"));StringBuilder value=new StringBuilder();for(int i=0;i<entries.length();i++){JSONObject e=entries.optJSONObject(i);value.append(e.optString("word",w)).append("\\n");JSONArray ph=e.optJSONArray("phonetics");if(ph!=null)for(int j=0;j<ph.length();j++){JSONObject p=ph.optJSONObject(j);if(p!=null&&!p.optString("text","").isEmpty())value.append("Pronunciation: ").append(p.optString("text")).append("\\n");}JSONArray meanings=e.optJSONArray("meanings");if(meanings!=null)for(int j=0;j<meanings.length();j++){JSONObject m=meanings.optJSONObject(j);value.append("\\n").append(m.optString("partOfSpeech","")).append("\\n");JSONArray defs=m.optJSONArray("definitions");if(defs!=null)for(int k=0;k<Math.min(4,defs.length());k++){JSONObject d=defs.optJSONObject(k);value.append("• ").append(d.optString("definition","")).append("\\n");if(!d.optString("example","").isEmpty())value.append("Example: ").append(d.optString("example")).append("\\n");}JSONArray syn=m.optJSONArray("synonyms");if(syn!=null&&syn.length()>0)value.append("Synonyms: ").append(syn.join(", ")).append("\\n");}}String result=value.toString();runOnUiThread(()->output.setText(result));}catch(Exception ex){runOnUiThread(()->output.setText(ex.getMessage()==null?"Dictionary unavailable.":ex.getMessage()));}});});}
    private void showTeach(){base("Teach");heading("What would you like to learn?","Choose a topic to start a guided lesson.");String[] topics={"Mathematics","English Language","Physics","Chemistry","Biology","Computer Science","Economics","Government","Literature"};for(String s:topics)tile("▤",s,"Learn with clear explanations and examples.",()->showChat("Teach me "+s+" from beginner level. Explain step by step, give examples and a short quiz."));}
    private void showSearch(){base("Search");heading("Search with CONCORD","Ask a question and explore it with AI.");EditText q=edit("What do you want to find out?");content.addView(q,fieldParams());button("Search",()->{String v=q.getText().toString().trim();if(!v.isEmpty())showChat("Search and explain: "+v);});}
    private void showHistory(){base("History");heading("Your conversations","Saved chats from your CONCORD account.");if(token.isEmpty()){button("Sign in to view history",()->showAuth(false));return;}TextView load=text("Loading your conversations…",13,MUTED,false);content.addView(load);worker.execute(()->{try{JSONObject data=post("/conversations",new JSONObject(),true);JSONArray a=data.optJSONArray("conversations");runOnUiThread(()->{if(content==null)return;content.removeView(load);if(a==null||a.length()==0){content.addView(text("No saved conversations yet.",13,MUTED,false));return;}for(int n=0;n<a.length();n++){JSONObject item=a.optJSONObject(n);String id=item.optString("id"),title=item.optString("title","Conversation");tile("◷",title,"Tap to continue this conversation.",()->loadConversation(id));}});}catch(Exception e){runOnUiThread(()->load.setText("Could not load history. Please try again."));}});}
    private void loadConversation(String id){worker.execute(()->{try{JSONObject d=post("/conversations/get",new JSONObject().put("conversationId",id),true);JSONArray a=d.optJSONArray("messages");runOnUiThread(()->{showChat(null);if(a!=null)for(int n=0;n<a.length();n++){JSONObject m=a.optJSONObject(n);addMessage(m.optString("role"),m.optString("content"));}});}catch(Exception e){runOnUiThread(()->toast("Could not open that conversation."));}});}
    private EditText edit(String hint){EditText e=new EditText(this);e.setTextColor(WHITE);e.setHintTextColor(MUTED);e.setHint(hint);e.setTextSize(15);e.setPadding(dp(14),dp(13),dp(14),dp(13));e.setBackground(bg(PANEL,13));return e;}
    private LinearLayout.LayoutParams fieldParams(){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(12);return p;}
    private void showChat(String prompt){
        currentView="Chat";root=column();root.setBackgroundColor(NAVY);setContentView(root);
        TextView title=text("✦  CONCORD AI",21,WHITE,true);title.setGravity(Gravity.CENTER);title.setIncludeFontPadding(true);title.setPadding(dp(12),dp(24),dp(12),dp(24));root.addView(title,new LinearLayout.LayoutParams(-1,dp(76)));
        TextView subtitle=text("A helpful study buddy for questions, ideas and the little things you’re figuring out.",11,MUTED,false);subtitle.setGravity(Gravity.CENTER);subtitle.setPadding(0,0,0,dp(8));root.addView(subtitle);
        messageScroll=new ScrollView(this);messageScroll.setFillViewport(false);messageScroll.setClipToPadding(false);messages=column();messages.setPadding(dp(16),dp(12),dp(16),dp(16));messageScroll.addView(messages);androidx.swiperefreshlayout.widget.SwipeRefreshLayout chatPull=new androidx.swiperefreshlayout.widget.SwipeRefreshLayout(this);chatPull.setColorSchemeColors(BLUE);chatPull.addView(messageScroll);chatPull.setOnRefreshListener(()->{chatPull.setRefreshing(false);toast("You’re all caught up.");});root.addView(chatPull,new LinearLayout.LayoutParams(-1,0,1));
        if(prompt==null)addMessage("assistant","Hey! Good to see you. What are we figuring out today?");
        LinearLayout composerBar=column();composerBar.setPadding(dp(12),dp(9),dp(12),dp(10));composerBar.setBackgroundColor(PANEL);
        LinearLayout compose=row();TextView attach=text("＋",24,WHITE,true);attach.setGravity(Gravity.CENTER);attach.setBackground(bg(Color.rgb(36,51,76),14));compose.addView(attach,new LinearLayout.LayoutParams(dp(48),dp(50)));attach.setOnClickListener(v->choosePhoto());
        composer=edit("Ask away — what’s on your mind?");composer.setMinLines(1);composer.setMaxLines(4);composer.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_MULTI_LINE|InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(0,-2,1);cp.leftMargin=dp(7);compose.addView(composer,cp);
        TextView send=text("↑",23,WHITE,true);send.setGravity(Gravity.CENTER);send.setBackground(bg(BLUE,14));LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(dp(52),dp(50));sp.leftMargin=dp(8);compose.addView(send,sp);composerBar.addView(compose);TextView hint=text("＋ Add a photo to solve a question, read a diagram or explain an image",10,MUTED,false);hint.setGravity(Gravity.CENTER);hint.setPadding(0,dp(6),0,0);composerBar.addView(hint);root.addView(composerBar,new LinearLayout.LayoutParams(-1,-2));
        attach.setContentDescription("Upload a photo or image");send.setOnClickListener(v->sendMessage());composer.setOnEditorActionListener((v,a,event)->{if(a==EditorInfo.IME_ACTION_SEND||a==EditorInfo.IME_ACTION_DONE){sendMessage();return true;}return false;});
        addBottomNav();
        if(prompt!=null){composer.setText(prompt);composer.post(this::sendMessage);}
    }
    private String cleanMarkdown(String s){return s.replaceAll("(?m)^\\s{0,3}#{1,6}\\s*","").replaceAll("\\*\\*(.*?)\\*\\*","$1").replaceAll("(?<!\\*)\\*([^*]+)\\*(?!\\*)","$1").replaceAll("~~(.*?)~~","$1").replaceAll("(?m)^\\s*[-*+]\\s+","• ").replaceAll("(?m)^\\s*>\\s?","");}
    private void addMessage(String role,String body){if(messages==null)return;LinearLayout bubble=column();bubble.setPadding(dp(15),dp(12),dp(15),dp(12));bubble.setBackground(bg(role.equals("user")?Color.rgb(28,67,133):PANEL,16));TextView label=text(role.equals("user")?"YOU":"CONCORD AI",9,role.equals("user")?Color.rgb(195,220,255):Color.rgb(120,170,255),true);TextView bodyView=text(role.equals("user")?body:cleanMarkdown(body),14,WHITE,false);bodyView.setLineSpacing(dp(3),1f);bodyView.setPadding(0,dp(6),0,0);bubble.addView(label);bubble.addView(bodyView);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(11);messages.addView(bubble,p);if(messageScroll!=null)messageScroll.post(()->messageScroll.fullScroll(View.FOCUS_DOWN));}
    private void choosePhoto(){Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);pick.addCategory(Intent.CATEGORY_OPENABLE);pick.setType("image/*");pick.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);startActivityForResult(pick,PICK_IMAGE);}
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){super.onActivityResult(requestCode,resultCode,data);if(requestCode!=PICK_IMAGE||resultCode!=RESULT_OK||data==null||data.getData()==null)return;Uri uri=data.getData();try{getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(Exception ignored){}worker.execute(()->{try{BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;try(InputStream in=getContentResolver().openInputStream(uri)){BitmapFactory.decodeStream(in,null,bounds);}int sample=1;while(bounds.outWidth/sample>1600||bounds.outHeight/sample>1600)sample*=2;BitmapFactory.Options opts=new BitmapFactory.Options();opts.inSampleSize=sample;Bitmap bitmap;try(InputStream in=getContentResolver().openInputStream(uri)){bitmap=BitmapFactory.decodeStream(in,null,opts);}if(bitmap==null)throw new Exception("This image could not be opened.");ByteArrayOutputStream bytes=new ByteArrayOutputStream();bitmap.compress(Bitmap.CompressFormat.JPEG,82,bytes);bitmap.recycle();String encoded=Base64.encodeToString(bytes.toByteArray(),Base64.NO_WRAP);String dataUrl="data:image/jpeg;base64,"+encoded;runOnUiThread(()->{pendingImageDataUrl=dataUrl;toast("Photo attached. Add a question or tap send to solve it.");});}catch(Exception e){runOnUiThread(()->toast("Couldn't attach that photo. Please choose another image."));}});}
    private void sendMessage(){if(sending||composer==null)return;String q=composer.getText().toString().trim();if(q.isEmpty()&&pendingImageDataUrl.isEmpty())return;if(!pendingImageDataUrl.isEmpty()&&q.isEmpty())q="Please solve the question in this photo. Read all visible text, show the steps clearly, and check the final answer.";String imageData=pendingImageDataUrl;final String message=q;pendingImageDataUrl="";composer.setText("");addMessage("user",message+(imageData.isEmpty()?"":"\n[Photo attached — image analysis requested]"));sending=true;TextView wait=text("One sec — I’m looking at this with you…",12,MUTED,false);messages.addView(wait);worker.execute(()->{try{JSONObject body=new JSONObject().put("message",message).put("level","examination-focused").put("mode",imageData.isEmpty()?"general":"math").put("conversationId",JSONObject.NULL);if(!imageData.isEmpty())body.put("image",new JSONObject().put("dataUrl",imageData));JSONObject data=post("/chat",body,!token.isEmpty());String answer=data.optString("answer","I couldn't generate a response. Please try again.");runOnUiThread(()->{if(messages!=null)messages.removeView(wait);addMessage("assistant",answer);sending=false;});}catch(Exception e){runOnUiThread(()->{if(messages!=null)messages.removeView(wait);toast(e.getMessage()==null?"CONCORD couldn't analyse that photo. Please try again.":e.getMessage());sending=false;});}});}
    private void showProfile(){
        if(token.isEmpty()){showAuth(false);return;}base("Profile");heading("My profile","Edit the details and learning preferences on your CONCORD account.");
        TextView load=text("Loading your account…",13,MUTED,false);content.addView(load);
        worker.execute(()->{try{JSONObject data=post("/profile/get",new JSONObject(),true);JSONObject u=data.optJSONObject("user");runOnUiThread(()->{if(content==null)return;content.removeView(load);if(u==null){content.addView(text("Unable to load your profile.",13,MUTED,false));return;}renderProfileForm(u);});}catch(Exception e){runOnUiThread(()->load.setText("Unable to load profile. Please try again."));}});
    }
    private void renderProfileForm(JSONObject user){
        EditText name=edit("Full name");name.setText(user.optString("name",""));content.addView(text("FULL NAME",10,MUTED,true));content.addView(name,fieldParams());
        EditText email=edit("Email address");email.setText(user.optString("email",""));email.setEnabled(false);content.addView(text("EMAIL ADDRESS",10,MUTED,true));content.addView(email,fieldParams());
        EditText focus=edit("Learning focus");focus.setText(user.optString("focus","Secondary school"));content.addView(text("LEARNING FOCUS",10,MUTED,true));content.addView(focus,fieldParams());
        button("Save profile changes",()->{String n=name.getText().toString().trim(),f=focus.getText().toString().trim();if(n.length()<2||f.isEmpty()){toast("Enter your name and learning focus.");return;}worker.execute(()->{try{JSONObject result=post("/profile/update",new JSONObject().put("name",n).put("focus",f),true);runOnUiThread(()->toast("Your profile has been updated."));}catch(Exception e){runOnUiThread(()->toast("We couldn't save your profile. Please try again."));}});});
    }
    private void showAuth(boolean signup){
        base("Account");heading(signup?"Create your account":"Sign in to CONCORD AI","Your account stays inside this app. No browser redirect.");
        EditText name=signup?edit("Full name"):null;if(name!=null){content.addView(text("FULL NAME",10,MUTED,true));content.addView(name,fieldParams());}
        EditText email=edit("Email address");email.setInputType(InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS|InputType.TYPE_CLASS_TEXT);content.addView(text("EMAIL ADDRESS",10,MUTED,true));content.addView(email,fieldParams());
        EditText password=edit("Password");password.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);if(android.os.Build.VERSION.SDK_INT>=26)password.setAutofillHints(signup?"newPassword":"password");content.addView(text("PASSWORD",10,MUTED,true));content.addView(password,fieldParams());
        CheckBox remember=new CheckBox(this);remember.setText("Remember me on this device");remember.setTextColor(WHITE);remember.setChecked(true);content.addView(remember);
        TextView suggest=text("Suggest a strong password",12,BLUE,true);if(signup)content.addView(suggest);suggest.setOnClickListener(v->{String chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*-_";StringBuilder value=new StringBuilder();SecureRandom rng=new SecureRandom();for(int i=0;i<24;i++)value.append(chars.charAt(rng.nextInt(chars.length())));password.setText(value.toString());password.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);});
        TextView status=text("",12,Color.rgb(255,185,120),false);content.addView(status);
        button(signup?"Create account":"Sign in",()->{String n=name==null?"":name.getText().toString().trim(),em=email.getText().toString().trim().toLowerCase(java.util.Locale.ROOT),pw=password.getText().toString();if(!em.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")){status.setText("Enter a valid email address.");return;}if(pw.isEmpty()||pw.length()>128||(signup&&(n.length()<2||pw.length()<12))){status.setText(signup?"Enter your name and use a password between 12 and 128 characters.":"Enter a password of 1 to 128 characters.");return;}boolean keep=remember.isChecked();status.setText("Connecting securely…");worker.execute(()->authenticate(signup,n,em,pw,status,keep));});
        button(signup?"Already have an account? Sign in":"Create a new account",()->showAuth(!signup));
    }
    private void authenticate(boolean signup,String name,String email,String password,TextView status,boolean keep){
        try{
            JSONObject credentials=new JSONObject().put("email",email).put("password",password).put("rememberMe",keep);if(signup)credentials.put("fullName",name);
            JSONObject account=postExternal(ID_API+(signup?"/api/register":"/api/login"),credentials,null);String session=account.optString("sessionToken");if(session.isEmpty())throw new Exception("Account verification failed.");
            byte[] random=new byte[32];new SecureRandom().nextBytes(random);String verifier=Base64.encodeToString(random,Base64.URL_SAFE|Base64.NO_PADDING|Base64.NO_WRAP);
            String challenge=Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.UTF_8)),Base64.URL_SAFE|Base64.NO_PADDING|Base64.NO_WRAP);
            byte[] stateBytes=new byte[32];new SecureRandom().nextBytes(stateBytes);String state=Base64.encodeToString(stateBytes,Base64.URL_SAFE|Base64.NO_PADDING|Base64.NO_WRAP);
            JSONObject authReq=new JSONObject().put("client_id","concord-ai-web").put("redirect_uri",REDIRECT).put("state",state).put("code_challenge",challenge).put("code_challenge_method","S256");
            JSONObject auth=postExternal(ID_API+"/oauth/authorize",authReq,session);String redirect=auth.optString("redirect");String code=android.net.Uri.parse(redirect).getQueryParameter("code"),returnedState=android.net.Uri.parse(redirect).getQueryParameter("state");if(code==null||!state.equals(returnedState))throw new Exception("Secure verification failed.");
            JSONObject exchanged=postExternal(ID_API+"/oauth/token",new JSONObject().put("client_id","concord-ai-web").put("redirect_uri",REDIRECT).put("code",code).put("code_verifier",verifier).put("rememberMe",keep),null);String access=exchanged.optString("access_token");if(access.isEmpty())throw new Exception("Sign-in could not be completed.");
            JSONObject workspace=post("/auth/sso",new JSONObject().put("dimaOneAccessToken",access),false);String newToken=workspace.optString("token");if(newToken.isEmpty())throw new Exception("Your CONCORD account could not be opened.");
            runOnUiThread(()->{token=newToken;SharedPreferences.Editor edit=prefs.edit();if(keep)edit.putString("token",token);else edit.remove("token");edit.apply();showDashboard();toast(signup?"Your DIMA ONE account is ready.":"Welcome back to CONCORD AI.");});
        }catch(Exception e){String reason=e.getMessage()==null?"":e.getMessage().trim();String message=reason.isEmpty()?"We couldn't reach the sign-in service. Check your internet connection and try again.":reason;if(message.length()>180)message=message.substring(0,180);final String shown=message;runOnUiThread(()->status.setText(shown));}
    }
    private JSONObject postExternal(String url,JSONObject body,String bearer)throws Exception{return request(url,body,bearer);}
    private JSONObject post(String path,JSONObject body,boolean auth)throws Exception{return request(API+path,body,auth&&!token.isEmpty()?token:null);}
    private JSONObject request(String url,JSONObject body,String bearer)throws Exception{
        HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();c.setRequestMethod("POST");c.setConnectTimeout(25000);c.setReadTimeout(60000);c.setDoOutput(true);c.setUseCaches(false);c.setRequestProperty("Content-Type","application/json; charset=utf-8");c.setRequestProperty("Accept","application/json");if(bearer!=null)c.setRequestProperty("Authorization","Bearer "+bearer);
        try(OutputStream o=c.getOutputStream()){o.write(body.toString().getBytes(StandardCharsets.UTF_8));}
        int code=c.getResponseCode();InputStream in=code>=200&&code<300?c.getInputStream():c.getErrorStream();ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[4096];int n;try{while(in!=null&&(n=in.read(buf))>0)out.write(buf,0,n);}finally{if(in!=null)in.close();}String raw=out.toString("UTF-8");c.disconnect();JSONObject result;try{result=raw.trim().isEmpty()?new JSONObject():new JSONObject(raw);}catch(Exception parse){throw new Exception("The sign-in service returned an unreadable response. Please try again.");}if(code<200||code>=300){String detail=result.optString("error",result.optString("message",""));if(detail.isEmpty())detail="Sign-in request failed (HTTP "+code+").";throw new Exception(detail);}return result;
    }
    private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
    // Native pull-to-refresh gesture. Chat is preserved; other screens are refreshed in place.
    private float pullStartY=0f; private boolean pullTracking=false;
    @Override public boolean dispatchTouchEvent(android.view.MotionEvent ev){
        if(ev.getAction()==android.view.MotionEvent.ACTION_DOWN){pullStartY=ev.getY();pullTracking=true;}
        else if(ev.getAction()==android.view.MotionEvent.ACTION_MOVE && pullTracking){
            float dy=ev.getY()-pullStartY;
            if(dy>dp(105) && pullStartY<dp(180)){
                pullTracking=false;Toast.makeText(this,"Refreshing CONCORD AI…",Toast.LENGTH_SHORT).show();
                if("Chat".equals(currentView)){if(messageScroll!=null)messageScroll.post(()->messageScroll.fullScroll(View.FOCUS_DOWN));Toast.makeText(this,"Your conversation is up to date.",Toast.LENGTH_SHORT).show();}
                else if("Profile".equals(currentView))showProfile();
                else if("Teach".equals(currentView))showTeach();
                else if("Search".equals(currentView))showSearch();
                else if("History".equals(currentView))showHistory();
                else if(token.isEmpty())showHome();else showDashboard();
            }
        } else if(ev.getAction()==android.view.MotionEvent.ACTION_UP||ev.getAction()==android.view.MotionEvent.ACTION_CANCEL){pullTracking=false;}
        return super.dispatchTouchEvent(ev);
    }
    @Override public void onBackPressed(){if(!"Home".equals(currentView)){if(token.isEmpty())showHome();else showDashboard();}else super.onBackPressed();}
    @Override protected void onDestroy(){super.onDestroy();worker.shutdown();}
}
