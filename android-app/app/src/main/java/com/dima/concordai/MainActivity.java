package com.dima.concordai;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.content.Context;
import android.widget.*;
import org.json.JSONObject;
import org.json.JSONArray;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String API="https://concord-ai-api.dvoltty.workers.dev/api";
    private static final int NAVY=Color.rgb(8,13,25), PANEL=Color.rgb(17,26,45), BLUE=Color.rgb(57,120,246), WHITE=Color.WHITE, MUTED=Color.rgb(165,180,205);
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private SharedPreferences prefs;
    private LinearLayout root, content, toolbar;
    private EditText composer;
    private LinearLayout messages;
    private ScrollView messageScroll;
    private String token="", currentView="home";
    private boolean sending=false;

    @Override public void onCreate(Bundle state){super.onCreate(state);getWindow().setStatusBarColor(NAVY);getWindow().setNavigationBarColor(NAVY);prefs=getSharedPreferences("concord",MODE_PRIVATE);token=prefs.getString("token","");handleAuthIntent(getIntent());if(token.isEmpty())showHome();else showDashboard();}
    @Override protected void onNewIntent(Intent intent){super.onNewIntent(intent);setIntent(intent);handleAuthIntent(intent);}
    private void handleAuthIntent(Intent i){Uri u=i==null?null:i.getData();if(u!=null&&"concordai".equals(u.getScheme())&&"auth".equals(u.getHost())){String t=u.getQueryParameter("token");if(t!=null&&!t.isEmpty()){token=t;prefs.edit().putString("token",token).apply();showDashboard();}}}
    private int dp(float v){return (int)(v*getResources().getDisplayMetrics().density+0.5f);}
    private TextView text(String s,int size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return t;}
    private GradientDrawableShape shape(int color,int radius){return new GradientDrawableShape(color,dp(radius));}
    private android.graphics.drawable.GradientDrawable bg(int color,int radius){android.graphics.drawable.GradientDrawable d=new android.graphics.drawable.GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
    private LinearLayout column(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.VERTICAL);return l;}
    private LinearLayout row(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.HORIZONTAL);l.setGravity(Gravity.CENTER_VERTICAL);return l;}
    private void base(String title,String subtitle){
        currentView=title;root=column();root.setBackgroundColor(NAVY);setContentView(root);
        toolbar=row();toolbar.setPadding(dp(18),dp(14),dp(18),dp(14));toolbar.setBackgroundColor(NAVY);
        TextView brand=text("✦  CONCORD AI",20,WHITE,true);toolbar.addView(brand,new LinearLayout.LayoutParams(0,-2,1));
        TextView status=text(token.isEmpty()?"GUEST":"● CONNECTED",10,token.isEmpty()?MUTED:Color.rgb(98,220,160),true);toolbar.addView(status);
        root.addView(toolbar);
        ScrollView sc=new ScrollView(this);content=column();content.setPadding(dp(18),dp(18),dp(18),dp(24));sc.addView(content);root.addView(sc,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout nav=row();nav.setPadding(dp(8),dp(8),dp(8),dp(8));nav.setBackgroundColor(PANEL);
        String[][] items={{"Home","⌂"},{"Chat","✧"},{"Teach","▤"},{"Search","⌕"},{"History","◷"}};
        for(String[] item:items){TextView b=text(item[1]+"\n"+item[0],11,item[0].equals(title)?WHITE:MUTED,true);b.setGravity(Gravity.CENTER);b.setPadding(dp(4),dp(8),dp(4),dp(8));nav.addView(b,new LinearLayout.LayoutParams(0,-2,1));b.setOnClickListener(v->{switch(item[0]){case "Home":showDashboard();break;case "Chat":showChat(null);break;case "Teach":showTeach();break;case "Search":showSearch();break;case "History":showHistory();break;}});}
        root.addView(nav);
    }
    private void heading(String h,String sub){TextView a=text(h,27,WHITE,true);content.addView(a);TextView b=text(sub,14,MUTED,false);b.setPadding(0,dp(7),0,dp(18));content.addView(b);}
    private void button(String label,Runnable action){TextView b=text(label,14,WHITE,true);b.setGravity(Gravity.CENTER);b.setPadding(dp(16),dp(15),dp(16),dp(15));b.setBackground(bg(BLUE,14));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(10);content.addView(b,p);b.setOnClickListener(v->action.run());}
    private void tile(String emoji,String title,String desc,Runnable action){LinearLayout c=column();c.setPadding(dp(16),dp(15),dp(16),dp(15));c.setBackground(bg(PANEL,16));TextView i=text(emoji+"  "+title,16,WHITE,true);c.addView(i);TextView d=text(desc,12,MUTED,false);d.setPadding(0,dp(6),0,0);c.addView(d);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(11);content.addView(c,p);c.setOnClickListener(v->action.run());}
    private void showHome(){base("Home","");heading("Think smarter.\nLearn faster.", "Your AI learning and productivity companion by DIMA.");tile("✧","Ask CONCORD","Get explanations, ideas and step-by-step help.",()->showChat(null));tile("▤","Teach me a topic","Learn a subject at your own pace.",()->showTeach());tile("⌕","AI Search","Ask questions and explore any topic.",()->showSearch());if(token.isEmpty())button("Sign in with DIMA ONE",()->startLogin());else button("Open my dashboard",()->showDashboard());}
    private void showDashboard(){base("Home","");heading("Welcome to CONCORD", "Your learning workspace is ready.");tile("✧","Start a conversation","Ask anything and get helpful answers.",()->showChat(null));tile("▤","Teach me a topic","Break difficult topics into simple lessons.",()->showTeach());tile("⌕","Search with AI","Explore facts, concepts and explanations.",()->showSearch());tile("◷","Conversation history","Continue a previous conversation.",()->showHistory());if(token.isEmpty())button("Sign in to save chats",()->startLogin());else button("Sign out",()->{token="";prefs.edit().remove("token").apply();showHome();});}
    private void showTeach(){base("Teach","");heading("What would you like to learn?","Choose a topic or type your own lesson request.");String[] topics={"Mathematics","English Language","Physics","Chemistry","Biology","Computer Science","Economics","Government","Literature"};for(String s:topics)tile("▤",s,"Learn with clear explanations and examples.",()->showChat("Teach me "+s+" from beginner level. Explain step by step, give examples and a short quiz."));}
    private void showSearch(){base("Search","");heading("Search with CONCORD","Ask a question and let AI help you explore it.");EditText q=edit("What do you want to find out?");content.addView(q,fieldParams());button("Search",()->{String v=q.getText().toString().trim();if(!v.isEmpty())showChat("Search and explain: "+v);});}
    private void showHistory(){base("History","");heading("Your conversations","Saved chats are linked to your CONCORD account.");if(token.isEmpty()){button("Sign in to view history",()->startLogin());return;}TextView load=text("Loading your conversations…",13,MUTED,false);content.addView(load);worker.execute(()->{try{JSONObject data=post("/conversations",new JSONObject(),true);JSONArray a=data.optJSONArray("conversations");runOnUiThread(()->{content.removeView(load);if(a==null||a.length()==0){content.addView(text("No saved conversations yet. Start a chat to create one.",13,MUTED,false));return;}for(int n=0;n<a.length();n++){JSONObject c=a.optJSONObject(n);String id=c.optString("id");String title=c.optString("title","Conversation");tile("◷",title,"Tap to continue this conversation.",()->loadConversation(id));}});}catch(Exception e){runOnUiThread(()->load.setText("Could not load history: "+e.getMessage()));}});}
    private void loadConversation(String id){worker.execute(()->{try{JSONObject d=new JSONObject().put("conversationId",id);JSONObject r=post("/conversations/get",d,true);JSONArray a=r.optJSONArray("messages");runOnUiThread(()->{showChat(null);if(a!=null)for(int n=0;n<a.length();n++){JSONObject m=a.optJSONObject(n);addMessage(m.optString("role"),m.optString("content"));}});}catch(Exception e){runOnUiThread(()->toast(e.getMessage()));}});}
    private EditText edit(String hint){EditText e=new EditText(this);e.setTextColor(WHITE);e.setHintTextColor(MUTED);e.setHint(hint);e.setTextSize(15);e.setPadding(dp(14),dp(13),dp(14),dp(13));e.setBackground(bg(PANEL,13));return e;}
    private LinearLayout.LayoutParams fieldParams(){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(12);return p;}
    private void showChat(String prompt){base("Chat","");heading("Chat with CONCORD","Ask a question, request an explanation or get help with your work.");messageScroll=new ScrollView(this);messages=column();messages.setPadding(dp(2),dp(6),dp(2),dp(12));messageScroll.addView(messages);content.addView(messageScroll,new LinearLayout.LayoutParams(-1,dp(360)));if(prompt==null&&messages.getChildCount()==0)addMessage("assistant","Hello! I'm CONCORD AI. What would you like help with today?");LinearLayout compose=row();composer=edit("Message CONCORD…");compose.addView(composer,new LinearLayout.LayoutParams(0,-2,1));TextView send=text("➤",19,WHITE,true);send.setGravity(Gravity.CENTER);send.setBackground(bg(BLUE,14));LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(dp(52),dp(50));sp.leftMargin=dp(8);compose.addView(send,sp);content.addView(compose);send.setOnClickListener(v->sendMessage());composer.setOnEditorActionListener((v,a,event)->{sendMessage();return true;});if(prompt!=null){composer.setText(prompt);composer.post(this::sendMessage);}}
    private void addMessage(String role,String body){if(messages==null)return;LinearLayout bubble=column();bubble.setPadding(dp(14),dp(11),dp(14),dp(11));bubble.setBackground(bg(role.equals("user")?Color.rgb(28,67,133):PANEL,15));TextView label=text(role.equals("user")?"YOU":"CONCORD",9,role.equals("user")?Color.rgb(195,220,255):Color.rgb(120,170,255),true);TextView bodyView=text(body,14,WHITE,false);bodyView.setPadding(0,dp(5),0,0);bubble.addView(label);bubble.addView(bodyView);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(10);messages.addView(bubble,p);if(messageScroll!=null)messageScroll.post(()->messageScroll.fullScroll(View.FOCUS_DOWN));}
    private void sendMessage(){if(sending||composer==null)return;String q=composer.getText().toString().trim();if(q.isEmpty())return;composer.setText("");addMessage("user",q);sending=true;TextView wait=text("CONCORD is thinking…",12,MUTED,false);messages.addView(wait);worker.execute(()->{try{JSONObject body=new JSONObject().put("message",q).put("level","examination-focused").put("mode","general").put("conversationId",JSONObject.NULL);JSONObject data=post("/chat",body,!token.isEmpty());String answer=data.optString("answer","I couldn't generate a response. Please try again.");runOnUiThread(()->{messages.removeView(wait);addMessage("assistant",answer);sending=false;});}catch(Exception e){runOnUiThread(()->{messages.removeView(wait);addMessage("assistant","Sorry, I couldn't connect: "+e.getMessage());sending=false;});}});}
    private JSONObject post(String path,JSONObject body,boolean auth)throws Exception{HttpURLConnection c=(HttpURLConnection)new URL(API+path).openConnection();c.setRequestMethod("POST");c.setConnectTimeout(20000);c.setReadTimeout(60000);c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json");if(auth&&!token.isEmpty())c.setRequestProperty("Authorization","Bearer "+token);try(OutputStream o=c.getOutputStream()){o.write(body.toString().getBytes(StandardCharsets.UTF_8));}int code=c.getResponseCode();InputStream in=code>=200&&code<300?c.getInputStream():c.getErrorStream();ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[4096];int n;while((n=in.read(buf))>0)out.write(buf,0,n);JSONObject result=new JSONObject(out.toString("UTF-8"));c.disconnect();if(code<200||code>=300)throw new Exception(result.optString("error","Request failed ("+code+")"));return result;}
    private void startLogin(){try{Intent i=new Intent(Intent.ACTION_VIEW,Uri.parse("https://dvoltty.github.io/concord-ai-by-dima/?native=1"));startActivity(i);}catch(Exception e){toast("Unable to open sign-in: "+e.getMessage());}}
    private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
    @Override public void onBackPressed(){if(!"Home".equals(currentView))showDashboard();else super.onBackPressed();}
    private static class GradientDrawableShape {int color,radius;GradientDrawableShape(int c,int r){color=c;radius=r;}}
}
