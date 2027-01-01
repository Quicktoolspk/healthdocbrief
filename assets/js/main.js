// HealthDocBrief — small UI helpers (no dependencies)
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  var topicSearch = document.getElementById('topic-search');
  var topicGrid = document.getElementById('topic-grid');
  var topicEmpty = document.getElementById('topic-empty');
  if (topicSearch && topicGrid && topicEmpty) {
    var topicCards = topicGrid.querySelectorAll('.topic-card');
    topicSearch.addEventListener('input', function () {
      var query = topicSearch.value.trim().toLowerCase();
      var visibleCount = 0;
      topicCards.forEach(function (card) {
        var matches = card.textContent.toLowerCase().indexOf(query) !== -1;
        card.hidden = !matches;
        if (matches) visibleCount++;
      });
      topicEmpty.hidden = visibleCount > 0;
    });
  }
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var subject = '[' + f.get('topic') + '] ' + (f.get('subject') || 'Message from HealthDocBrief website');
      var body = 'Name: ' + f.get('name') + '\nEmail: ' + f.get('email') + '\n\n' + f.get('message');
      window.location.href = 'mailto:contact.healthdocbrief@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  // ---- Table of contents + reading time (article pages) ----
  var body = document.querySelector('.article-body');
  if (body) {
    var toc = document.getElementById('toc-list');
    var heads = body.querySelectorAll('h2[id], h2:not(.no-toc)');
    if (toc) {
      var n = 0;
      body.querySelectorAll('h2').forEach(function (h) {
        if (h.closest('.takeaways, .see-doctor, .sources, .related')) return;
        if (!h.id) { n++; h.id = 'section-' + n; }
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent;
        li.appendChild(a); toc.appendChild(li);
      });
    }
    var words = (body.innerText || '').trim().split(/\s+/).length;
    var mins = Math.max(1, Math.round(words / 220));
    document.querySelectorAll('[data-reading-time]').forEach(function (el) { el.textContent = mins + ' min read'; });
  }

  // ---- Cookie consent (stores choice; load analytics/ads only after "accepted") ----
  var KEY = 'hdb-consent';
  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.hdbOnConsent = function () {
    // TODO (after Search Console/analytics/AdSense are approved):
    // load Google Analytics / AdSense scripts here. This runs only when the visitor accepted.
  };
  var banner = document.getElementById('consent');
  var choice = getChoice();
  if (choice === 'accepted') { window.hdbOnConsent(); }
  else if (banner && !choice) { banner.hidden = false; }
  if (banner) {
    banner.querySelector('.accept').addEventListener('click', function () { setChoice('accepted'); banner.hidden = true; window.hdbOnConsent(); });
    banner.querySelector('.decline').addEventListener('click', function () { setChoice('declined'); banner.hidden = true; });
  }

  // ---- Homepage search over published briefs (client-side, no backend) ----
  var searchInput = document.getElementById('site-search');
  var searchResults = document.getElementById('search-results');
  var searchForm = document.getElementById('site-search-form');
  if (searchInput && searchResults) {
    var BRIEFS = [
      ['Understanding high blood pressure','briefs/understanding-high-blood-pressure.html','Conditions','hypertension bp systolic diastolic'],
      ['Routine health screenings by age','briefs/routine-health-screenings-by-age.html','Prevention','checkup screening age'],
      ['Type 2 diabetes: early signs, blood sugar and daily care','conditions/type-2-diabetes-early-signs-blood-sugar-daily-care.html','Conditions','diabetes glucose sugar'],
      ['High cholesterol: what the numbers mean','conditions/high-cholesterol-what-numbers-mean-heart-healthy-habits.html','Conditions','cholesterol ldl hdl heart'],
      ['Lipoprotein(a): what your numbers mean and heart risk','conditions/lipoprotein-a-what-numbers-mean-heart-risk.html','Conditions','lpa lipoprotein heart'],
      ['Iron deficiency: symptoms, ferritin levels and treatment','conditions/iron-deficiency-symptoms-ferritin-levels-treatment.html','Conditions','iron ferritin anemia fatigue'],
      ['How to Reverse Prediabetes: Practical Action Plan','conditions/prediabetes-numbers-symptoms-how-to-reverse-it.html','Conditions','how to reverse prediabetes reverse prediabetes prediabetes diet a1c 5.7 6.4 borderline diabetes blood sugar plan'],
      ['Norovirus: symptoms, recovery and hydration','conditions/norovirus-symptoms-recovery-hydration.html','Conditions','norovirus stomach flu vomiting'],
      ['PCOS symptoms','conditions/pcos-symptoms.html','Conditions','pcos polycystic ovary'],
      ['How Can I Tell If I Have Thyroid Problems?','conditions/thyroid-symptoms.html','Conditions','how can i tell if i have thyroid problems thyroid symptoms signs of thyroid problems underactive thyroid overactive thyroid tsh test hypothyroidism hyperthyroidism'],
      ['What are the symptoms of vitamin D deficiency? Signs and testing','conditions/vitamin-d-deficiency.html','Conditions','what is a symptom of vitamin d deficiency what are the symptoms signs low vitamin d bone pain muscle weakness tiredness blood test levels ng ml nmol supplement'],
      ['Mental health: meaning and examples','conditions/mental-health-meaning-and-examples.html','Conditions','mental health wellbeing'],
      ['Home health care vs hospice care','conditions/home-health-care-vs-hospice-care.html','Conditions','hospice home care'],
      ['Shortness of breath: when it is mild vs urgent','symptoms-guides/shortness-of-breath-when-it-is-mild-vs-urgent.html','Symptoms & Guides','breath breathing urgent'],
      ['Dizziness and lightheadedness: causes and warning signs','symptoms-guides/dizziness-lightheadedness-common-causes-warning-signs.html','Symptoms & Guides','dizzy vertigo lightheaded'],
      ['RSV symptoms in babies, children and adults','symptoms-guides/rsv-symptoms-babies-children-adults.html','Symptoms & Guides','rsv respiratory virus'],
      ['Headaches: types, causes and red flags','symptoms-guides/headaches-symptoms-types-causes-red-flags.html','Symptoms & Guides','headache migraine'],
      ['What Causes Chronic Fatigue?','symptoms-guides/fatigue-causes.html','Symptoms & Guides','what causes chronic fatigue chronic fatigue causes persistent fatigue tired all the time fatigue blood tests me cfs thyroid ferritin sleep apnoea'],
      ['Primary care vs urgent care vs ER','symptoms-guides/primary-care-vs-urgent-care-vs-er.html','Symptoms & Guides','urgent care emergency er doctor'],
      ['What is home health care?','symptoms-guides/what-is-home-health-care.html','Symptoms & Guides','home health care'],
      ['Bloated stomach: causes and relief','symptoms-guides/bloated-stomach-and-hard.html','Symptoms & Guides','bloating stomach gas'],
      ['Can Anxiety Cause Dizziness? Causes and Calm Steps','symptoms-guides/can-anxiety-cause-dizziness.html','Symptoms &amp; Guides','can anxiety cause dizziness anxiety dizziness lightheaded panic attack dizzy hyperventilation anxiety symptoms'],
      ['Can a UTI cause bloating?','symptoms-guides/can-uti-cause-bloating.html','Symptoms & Guides','uti bloating urinary'],
      ['Could Sinuses Cause Dizziness? Sinus Pressure and Balance','symptoms-guides/can-sinus-cause-dizziness.html','Symptoms &amp; Guides','could sinuses cause dizziness can sinus cause dizziness sinus pressure dizzy sinusitis dizziness ear pressure balance'],
      ['Dizziness causes and vertigo relief','symptoms-guides/dizziness-causes-vertigo-relief.html','Symptoms & Guides','vertigo dizziness'],
      ['Does coffee cause bloating?','symptoms-guides/does-coffee-cause-bloating.html','Symptoms & Guides','coffee bloating'],
      ['Why does creatine cause bloating? Water retention explained','symptoms-guides/does-creatine-make-you-bloated.html','Symptoms & Guides','why does creatine cause bloating water retention loading stomach discomfort weight gain'],
      ['Can Dehydration Cause Dizziness? Signs and Safe Fixes','symptoms-guides/does-dehydration-cause-dizziness.html','Symptoms & Guides','can dehydration cause dizziness does dehydration cause dizziness dehydration dizziness lightheaded standing low blood pressure thirst dark urine rehydration electrolytes'],
      ['Can High Cholesterol Cause Dizziness? Honest Answer','symptoms-guides/can-high-cholesterol-cause-dizziness.html','Symptoms & Guides','can high cholesterol cause dizziness high cholesterol dizziness cholesterol symptoms dizzy lightheaded circulation plaque statin dizziness blood pressure'],
      ['Does high blood pressure cause dizziness?','symptoms-guides/does-high-blood-pressure-cause-dizziness.html','Symptoms & Guides','blood pressure dizziness hypertension'],
      ['Foods That Prevent Gas and Bloating','symptoms-guides/foods-that-help-with-bloating.html','Symptoms & Guides','foods that prevent gas and bloating foods that help with bloating what to eat for bloating ginger for bloating peppermint tea bloating foods that cause gas bloating trigger foods reduce bloating after eating'],
      ['How to stop dizziness','symptoms-guides/how-to-stop-dizziness.html','Symptoms & Guides','dizziness stop relief'],
      ['How to stop stomach bloating','symptoms-guides/how-to-stop-stomach-bloating.html','Symptoms & Guides','bloating stomach relief'],
      ['Menstrual bloating relief','symptoms-guides/menstrual-bloating-relief.html','Symptoms & Guides','period menstrual bloating'],
      ['Night time sweats menopause: causes and cooling relief','symptoms-guides/night-time-sweats-menopause.html','Symptoms & Guides','menopause night sweats perimenopause hot flashes thyroid vasomotor'],
      ['Night sweats pregnancy: early signs, causes and cooling relief','symptoms-guides/night-sweats-pregnancy.html','Symptoms & Guides','pregnancy night sweats early pregnancy sweating sign progesterone fever'],
      ['How long do night sweats last postpartum? Timeline and red flags','symptoms-guides/sweating-at-night-post-pregnancy.html','Symptoms & Guides','how long do night sweats last postpartum post pregnancy after birth breastfeeding sweating timeline mastitis thyroid'],
      ['Can Zoloft Cause Night Sweats?','symptoms-guides/ssri-antidepressant-night-sweats.html','Symptoms & Guides','can zoloft cause night sweats zoloft night sweats sertraline sweating ssri night sweats lexapro prozac celexa sweating antidepressant night sweats serotonin syndrome signs do not stop zoloft suddenly'],
      ['What infections cause night sweats: flu duration and red flags','symptoms-guides/what-infections-cause-night-sweats.html','Symptoms & Guides','infections night sweats flu fever tuberculosis tb endocarditis hiv bacterial viral how long'],
      ['Cold sweats at night: causes, stress and low blood sugar','symptoms-guides/what-causes-cold-sweats-at-night.html','Symptoms & Guides','cold sweats night clammy stress anxiety low blood sugar hypoglycemia sleep apnea cold sweaty feet diaphoresis'],
      ['Why Do I Keep Getting Night Sweats?','symptoms-guides/how-to-manage-night-sweats.html','Symptoms & Guides','why do i keep getting night sweats recurring night sweats how to manage night sweats night sweats causes medicines alcohol hormones thyroid tests cooling bedding'],
      ['Night sweats in men and low testosterone: causes, testing and red flags','symptoms-guides/night-sweats-in-men-low-testosterone.html','Symptoms & Guides','night sweats men low testosterone hypogonadism male hot flashes testosterone testing sleep apnea thyroid'],
      ['Hypothyroidism and night sweats: levothyroxine, causes and testing','symptoms-guides/hypothyroidism-thyroid-medication-night-sweats.html','Symptoms & Guides','hypothyroidism night sweats levothyroxine thyroid medication sweating underactive thyroid TSH free T4'],
      ['Night sweats and lymphoma: symptoms, cancer warning signs and testing','symptoms-guides/night-sweats-lymphoma-cancer-warning-signs.html','Symptoms & Guides','night sweats lymphoma cancer warning signs B symptoms swollen lymph nodes drenching night sweats Hodgkin non-Hodgkin'],
      ['Why am I so bloated I look pregnant? Causes, relief and red flags','symptoms-guides/why-am-i-so-bloated-i-look-pregnant.html','Symptoms & Guides','bloated look pregnant stomach swelling distension gas constipation IBS hormones period bloating women'],
      ['Can vitamin D deficiency cause weight gain?','conditions/can-vitamin-d-deficiency-cause-weight-gain.html','Conditions','vitamin d deficiency weight gain obesity supplements lose weight low vitamin d fat'],
      ['Why am I bloated after eating? Causes, triggers and relief','symptoms-guides/why-am-i-bloated-after-eating.html','Symptoms & Guides','bloated after eating meals food gas stomach swelling portion constipation IBS'],
      ['Why am I bloated all the time? Causes, tests and relief','symptoms-guides/why-am-i-bloated-all-the-time.html','Symptoms & Guides','bloated all the time constant bloating morning constipation IBS coeliac persistent'],
      ['What causes bloating in women? Hormones, gut and red flags','symptoms-guides/what-causes-bloating-in-women.html','Symptoms & Guides','what causes bloating in women hormones period menopause endometriosis PCOS ovarian'],
      ['What causes night sweats in men over 60? Causes and red flags','symptoms-guides/night-sweats-men-over-60.html','Symptoms & Guides','night sweats men over 60 older men testosterone sleep apnoea medicines'],
      ['Can Iron Deficiency Cause Hair Loss? Ferritin and Shedding','conditions/can-iron-deficiency-cause-hair-loss.html','Conditions','iron deficiency hair loss ferritin low iron shedding telogen effuvium anaemia hair thinning women'],
      ['Vertigo When Lying Down: BPPV Causes and Relief','symptoms-guides/vertigo-when-lying-down.html','Symptoms & Guides','vertigo when lying down bppv spinning in bed rolling over dizzy lying flat epley manoeuvre inner ear crystals'],
      ['Waking Up at 3 AM Every Night: Causes and Fixes','wellness/waking-up-at-3-am.html','Wellness','waking up at 3 am every night wake up 3am insomnia early waking cortisol alcohol sleep apnoea cant sleep'],
      ['Can Gut Health Affect Anxiety? Gut-Brain Link','wellness/gut-health-and-anxiety.html','Wellness','gut health anxiety gut brain connection axis microbiome ibs anxiety stomach anxiety probiotics fibre'],
      ['Chest Pain When Breathing In: Causes and Red Flags','symptoms-guides/chest-pain-when-breathing-in.html','Symptoms & Guides','chest pain when breathing in sharp pain breathing pleurisy pleuritic pain pulmonary embolism rib pain costochondritis'],
      ['How to Lower A1C in 3 Months: Practical Plan','conditions/how-to-lower-a1c.html','Conditions','how to lower a1c lower hba1c in 3 months prediabetes diet exercise blood sugar control a1c target'],
      ['Vitamin B12 Deficiency Symptoms: Signs, Causes and Tests','conditions/vitamin-b12-deficiency-symptoms.html','Conditions','vitamin b12 deficiency symptoms low b12 signs pins and needles sore tongue tiredness pernicious anaemia b12 blood test'],
      ['Magnesium Deficiency Symptoms: Cramps, Twitching and Tests','conditions/magnesium-deficiency-symptoms.html','Conditions','magnesium deficiency symptoms low magnesium signs muscle cramps twitching magnesium blood test foods high in magnesium'],
      ['How to Combat Brain Fog','symptoms-guides/brain-fog-causes.html','Symptoms & Guides','how to combat brain fog what helps with brain fog brain fog causes how to clear brain fog brain fog treatment mentally foggy poor concentration'],
      ['Circadian Rhythm: Body Clock, Sleep Cycle and Reset','wellness/circadian-rhythm.html','Wellness','circadian rhythm body clock sleep wake cycle melatonin light shift work jet lag reset'],
      ['A1C (HbA1c) Test Explained: Ranges in % and mmol/mol','conditions/a1c-hba1c-test-explained.html','Conditions','a1c hba1c test normal prediabetes diabetes range mmol/mol percent lower'],
      ['Best Bedding for Night Sweats: Breathable Materials','symptoms-guides/best-bedding-for-night-sweats.html','Symptoms & Guides','best bedding night sweats cotton linen bamboo breathable sheets duvet'],
      ['Ideal Room Temperature for Night Sweats','symptoms-guides/ideal-room-temperature-for-night-sweats.html','Symptoms & Guides','ideal room temperature night sweats bedroom temperature sleep cool fan'],
      ['Chest Pain: Causes, Red Flags and Emergency Signs','symptoms-guides/chest-pain.html','Symptoms & Guides','chest pain heart attack emergency angina pressure squeezing'],
      ['Can Steroids Cause Night Sweats? Prednisone and Prednisolone','symptoms-guides/steroids-night-sweats.html','Symptoms & Guides','steroids night sweats prednisone prednisolone corticosteroids sweating'],
      ['Can Opioids Cause Night Sweats? Withdrawal and Safety','symptoms-guides/opioids-night-sweats.html','Symptoms & Guides','opioids night sweats withdrawal codeine tramadol morphine sweating'],
      ['Can Diabetes Cause Night Sweats? Low Blood Sugar at Night','symptoms-guides/diabetes-night-sweats.html','Symptoms & Guides','diabetes night sweats low blood sugar hypoglycemia night sweating'],
      ['Can GERD or Acid Reflux Cause Night Sweats?','symptoms-guides/gerd-acid-reflux-night-sweats.html','Symptoms & Guides','GERD night sweats acid reflux sweating heartburn GORD'],
      ['Eating Before Bed and Sweating at Night: Why It Happens','symptoms-guides/eating-before-bed-sweating.html','Symptoms & Guides','eating before bed sweating late meal night sweats food'],
      ['Night Sweats Before Your Period: PMS Causes and Relief','symptoms-guides/night-sweats-before-period-pms.html','Symptoms & Guides','night sweats before period PMS premenstrual sweating hormones'],
      ['What are the benefits of magnesium oxide? Uses and side effects','wellness/magnesium-oxide-benefits.html','Wellness','magnesium oxide benefits constipation antacid supplement form'],
      ['What are the benefits of magnesium for sleep? Evidence and best form','wellness/magnesium-for-sleep-benefits.html','Wellness','magnesium sleep insomnia glycinate bedtime supplement'],
      ['What are the benefits of magnesium threonate? Evidence and safety','wellness/magnesium-threonate-benefits.html','Wellness','magnesium threonate Magtein memory focus brain sleep'],
      ['What is an advance healthcare directive?','prevention/what-is-an-advance-healthcare-directive.html','Prevention','advance directive living will'],
      ['Fiber and hydration for everyday gut health','wellness/fiber-hydration-everyday-gut-health.html','Wellness','fiber hydration gut digestion'],
      ['Why Is Gut Health Important?','wellness/how-to-improve-gut-health.html','Wellness','why is gut health important how do i fix my gut health how to improve gut health how to increase gut health gut health foods fibre fermented foods microbiome'],
      ['Better sleep hygiene: habits for restful nights','wellness/better-sleep-hygiene-practical-habits-restful-nights.html','Wellness','sleep insomnia rest'],
      ['Is hot water good for health?','wellness/is-hot-water-good-for-health.html','Wellness','hot water hydration'],
      ['Magnesium: health benefits','wellness/magnesium-health-benefits.html','Wellness','magnesium supplement'],
      ['Health and wellbeing: what it means','wellness/health-and-wellbeing-what-it-means.html','Wellness','wellbeing wellness'],
      ['Home health care vs long-term care','wellness/home-health-care-vs-long-term-care.html','Wellness','home care long term'],
      ['Understanding routine blood tests','medical-updates/understanding-routine-blood-tests-cbc-basic-panels.html','Medical Updates','blood test cbc lab results']
      ['Why Am I Still Tired After Sleeping 8 Hours?','wellness/tired-after-sleeping-8-hours.html','Wellness','still tired after sleeping 8 hours tired after 8 hours sleep wake up tired unrefreshing sleep sleep apnoea fatigue causes thyroid iron deficiency sleep quality'],
      ['Can Thyroid Problems Cause Hair Loss?','conditions/can-thyroid-cause-hair-loss.html','Conditions','can thyroid cause hair loss thyroid hair loss hypothyroidism hair loss hyperthyroidism hair thinning thyroid symptoms hair shedding TSH free T4'],
      ['Low Ferritin Symptoms: Signs Iron Stores Are Low','conditions/low-ferritin-symptoms.html','Conditions','low ferritin symptoms ferritin levels low iron stores ferritin hair loss restless legs iron deficiency without anaemia ferritin test fatigue'],
      ['Can High Cholesterol Cause Fatigue?','conditions/can-high-cholesterol-cause-fatigue.html','Conditions','can high cholesterol cause fatigue high cholesterol fatigue cholesterol tiredness statin fatigue cholesterol symptoms ldl heart health'],
      ['Does Perimenopause Cause Fatigue?','symptoms-guides/does-perimenopause-cause-fatigue.html','Symptoms','does perimenopause cause fatigue perimenopause fatigue perimenopause tiredness extreme fatigue perimenopause perimenopause exhaustion why am i so tired in perimenopause perimenopause fatigue treatment'],
      ['How to Treat Hair Loss in Women','conditions/what-causes-hair-loss-in-women.html','Conditions','how to treat hair loss in women can low iron cause hair loss in women what causes hair loss in women female hair loss ferritin hair shedding minoxidil'],
      ['Are Pickles Good for Gut Health?','wellness/are-pickles-good-for-gut-health.html','Wellness','are pickles good for gut health fermented pickles probiotics pickles gut health vinegar pickles kimchi sauerkraut sodium fermented foods'],
      ['Is Greek Yogurt Good for Gut Health?','wellness/is-greek-yogurt-good-for-gut-health.html','Wellness','is greek yogurt good for gut health greek yogurt probiotics live cultures yogurt gut health plain yogurt protein lactose fermented foods'],
      ['Christmas Health Guide','wellness/christmas-health-guide.html','Wellness','christmas health guide healthy christmas holiday health tips christmas bloating christmas overeating alcohol sleep stress flu season blood sugar leftovers food safety'],
      ['Holiday Heart Syndrome at Christmas','wellness/holiday-heart-syndrome-christmas.html','Wellness','holiday heart syndrome heart attacks christmas christmas eve heart attack risk alcohol atrial fibrillation irregular heartbeat christmas chest pain warning signs cold weather heart'],
      ['Christmas Depression and Holiday Blues','wellness/christmas-depression-holiday-blues.html','Wellness','christmas depression holiday blues why do i feel sad at christmas feeling depressed at christmas christmas loneliness seasonal affective disorder sad winter depression christmas stress grief at christmas mental health christmas'],
      ['How to Avoid Weight Gain at Christmas','wellness/how-to-avoid-weight-gain-at-christmas.html','Wellness','how to avoid weight gain at christmas how much weight do you gain over christmas christmas weight gain holiday weight gain winter weight watch christmas diet tips avoid gaining weight holidays'],
      ['Waking Up Drenched in Sweat at Night in Women','symptoms-guides/what-are-night-sweats-a-sign-of.html','Symptoms & Guides','waking up drenched in sweat in the middle of the night female night sweats women drenched in sweat at night female causes menopause perimenopause night sweats before period postpartum night sweats thyroid night sweats when to see a doctor'],
      ['Do Chia Seeds Help With Bloating?','wellness/do-chia-seeds-help-with-bloating.html','Wellness','do chia seeds help with bloating chia seeds bloating chia seeds gas soaked chia seeds chia pudding fibre bloating how much chia seeds per day chia vs flax psyllium'],
      ['Flu B Symptoms: How Long Does It Last?','symptoms-guides/flu-b-symptoms-how-long-does-it-last.html','Symptoms & Guides','flu b symptoms 2026 how long does it last influenza b symptoms how long does flu b last flu b contagious influenza b vs a flu timeline flu recovery antiviral flu vaccine'],
      ['Hyperhidrosis: Excessive Sweating Causes and Treatments','symptoms-guides/hyperhidrosis-excessive-sweating.html','Symptoms & Guides','hyperhidrosis excessive sweating sweaty palms sweaty feet sweaty armpits facial sweating primary hyperhidrosis secondary hyperhidrosis antiperspirant aluminium chloride iontophoresis botox sweating treatment when to see doctor'],
      ['H5N2 Bird Flu: Human Risk and Precautions','symptoms-guides/h5n2-bird-flu-human-risk.html','Symptoms & Guides','h5n2 bird flu h5n2 human risk avian influenza h5n1 vs h5n2 bird flu symptoms bird flu precautions backyard chickens bird flu food safety eggs poultry'],
      ['What Is MERS? Camel Flu','symptoms-guides/what-is-mers-camel-flu.html','Symptoms & Guides','camel flu what is mers mers cov middle east respiratory syndrome dromedary camel symptoms fever cough breathlessness travel precautions raw camel milk'],
      ['Lower Back Pain Stretches','wellness/lower-back-pain-stretches.html','Wellness','lower back pain stretches back pain stretches lower back stretches knee to chest pelvic tilts cat cow child pose figure four stretch hamstring stretch back pain relief exercises'],
      ['How Much Sleep Do Adults Need?','wellness/how-much-sleep-do-adults-need.html','Wellness','how much sleep do adults need sleep hours by age adult sleep 7 to 9 hours signs not enough sleep sleep debt weekend catch up sleep naps chronotype sleep quality'],
      ['When to Take Vitamin D: Morning or Night?','wellness/when-to-take-vitamin-d-morning-or-night.html','Wellness','when to take vitamin d morning or night vitamin d with food vitamin d breakfast vitamin d before bed vitamin d sleep d3 vs d2 how much vitamin d winter nhs 10 micrograms'],
      ['When Are You No Longer Contagious With the Flu?','symptoms-guides/when-are-you-no-longer-contagious-with-flu.html','Symptoms & Guides','when are you no longer contagious with the flu how long are you contagious with flu flu contagious period fever free 24 hours return to work flu return to school flu cdc respiratory virus guidance flu mask hygiene'],
      ['COVID-19 in 2026: Symptoms, Testing and Isolation','symptoms-guides/covid-19-symptoms-testing-2026.html','Symptoms & Guides','covid 19 covid-19 symptoms 2026 covid testing rapid antigen test covid isolation how long contagious covid vs flu vs cold covid antiviral long covid covid vaccine when to seek care'],
      ['What Are Peptides? Supplements, Injections and Safety','wellness/what-are-peptides-are-they-safe.html','Wellness','peptide what are peptides peptide supplements are peptides safe collagen peptides BPC-157 TB-500 peptide injections growth hormone secretagogues GLP-1 creatine peptide'],
      ['Does High Blood Pressure Cause Fatigue?','conditions/does-high-blood-pressure-cause-fatigue.html','Conditions','does high blood pressure cause fatigue high blood pressure tiredness hypertension fatigue blood pressure medicine tired sleep apnoea fatigue'],
      ['Can Thyroid Eye Disease Go Away?','conditions/can-thyroid-eye-disease-go-away.html','Conditions','can thyroid eye disease go away thyroid eye disease treatment graves eye disease how long thyroid eye disease lasts teprotumumab'],
      ['How Long Does Brain Fog Last?','symptoms-guides/how-long-does-brain-fog-last.html','Symptoms & Guides','how long does brain fog last brain fog duration brain fog recovery long covid brain fog menopause brain fog brain fog treatment'],
      ['Can Allergies Cause Brain Fog?','symptoms-guides/can-allergies-cause-brain-fog.html','Symptoms & Guides','can allergies cause brain fog hay fever brain fog allergy fatigue antihistamine drowsiness allergic rhinitis concentration'],
      ['Is Coffee Good for Gut Health?','wellness/is-coffee-good-for-gut-health.html','Wellness','is coffee good for gut health coffee gut microbiome coffee polyphenols decaf gut health coffee reflux ibs'],
      ['Are Eggs Good for Gut Health?','wellness/are-eggs-good-for-gut-health.html','Wellness','are eggs good for gut health eggs gut microbiome choline tmao egg intolerance eggs bloating'],
      ['Can Allergies Cause Dizziness?','symptoms-guides/can-allergies-cause-dizziness.html','Symptoms','can allergies cause dizziness allergies dizziness hay fever dizzy sinus pressure dizziness allergy medicine dizziness'],
      ['Can a Pinched Nerve Cause Dizziness?','symptoms-guides/can-a-pinched-nerve-cause-dizziness.html','Symptoms','can a pinched nerve cause dizziness pinched nerve neck dizziness cervical radiculopathy dizziness neck pain dizzy'],
      ['Does Dehydration Cause Fatigue?','symptoms-guides/does-dehydration-cause-fatigue.html','Symptoms','does dehydration cause fatigue dehydration tiredness signs of dehydration fatigue how much water fatigue'],
      ['Is Sourdough Good for Gut Health?','wellness/is-sourdough-good-for-gut-health.html','Wellness','is sourdough good for gut health sourdough digestion benefits fermented bread gut sourdough bloating'],
      ['Can Low Iron Cause Brain Fog?','conditions/can-low-iron-cause-brain-fog.html','Conditions','can low iron cause brain fog low ferritin brain fog iron deficiency concentration low iron symptoms'],
      ['Do Statins Cause Brain Fog?','conditions/do-statins-cause-brain-fog.html','Conditions','do statins cause brain fog statin memory problems statin side effects brain fog cholesterol medicine fog'],
      ['Can Anemia Cause Brain Fog?','conditions/can-anemia-cause-brain-fog.html','Conditions','can anemia cause brain fog anaemia brain fog anemia symptoms concentration low haemoglobin fatigue iron deficiency anemia b12 anemia'],
      ['Does Medicare Cover GLP-1 for Prediabetes?','conditions/does-medicare-cover-glp-1-for-prediabetes.html','Conditions','does medicare cover glp-1 for prediabetes medicare glp-1 bridge prediabetes bmi 27 wegovy zepbound medicare weight loss coverage'],
      ['Flu vs COVID vs RSV Symptoms','symptoms-guides/flu-vs-covid-vs-rsv-symptoms.html','Symptoms & Guides','flu vs covid vs rsv symptoms difference between flu covid rsv flu or covid rsv symptoms adults covid symptoms flu symptoms'],
      ['What Does Dry January Mean?','wellness/what-does-dry-january-mean.html','Wellness','what does dry january mean dry january benefits dry january liver alcohol free january benefits of not drinking for a month'],
      ['Creatine for Women','wellness/creatine-for-women.html','Wellness','creatine for women how much creatine should a woman take is creatine good for women is creatine safe for women creatine weight gain women'],
      ['GLP-1 Supplements','wellness/glp-1-supplements.html','Wellness','glp-1 supplements do glp-1 supplements work natural glp-1 supplement berberine glp-1 glp-1 support supplement best glp-1 supplement without prescription'],
      ['Magnesium Glycinate Benefits','wellness/magnesium-glycinate-benefits.html','Wellness','magnesium glycinate benefits magnesium glycinate for sleep how much magnesium glycinate should i take magnesium glycinate vs citrate magnesium glycinate side effects best time to take magnesium glycinate'],
      ['Ceylon Cinnamon Benefits','wellness/ceylon-cinnamon-benefits.html','Wellness','ceylon cinnamon benefits ceylon vs cassia cinnamon coumarin cinnamon blood sugar how much ceylon cinnamon per day true cinnamon'],
      ['What Is Fibermaxxing?','wellness/what-is-fibermaxxing.html','Wellness','what is fibermaxxing fibermaxxing benefits how much fibre per day high fibre diet bloating fibre foods gut health'],
      ['Cortisol Face','wellness/cortisol-face.html','Wellness','cortisol face what is cortisol face puffy face stress high cortisol symptoms moon face cortisol face how to fix'],
      ['How Many Grams of Protein Per Day','wellness/how-much-protein-per-day.html','Wellness','how many grams of protein per day how much protein per day protein per kg body weight protein for muscle gain protein for weight loss protein for older adults high protein foods grams'],
      ['What Is Cortisol','wellness/what-is-cortisol.html','Wellness','what is cortisol what does cortisol do cortisol hormone high cortisol symptoms low cortisol symptoms cortisol test cushing syndrome addison disease stress hormone'],
      ['What Foods Raise Cortisol Levels','wellness/what-foods-raise-cortisol-levels.html','Wellness','what foods raise cortisol levels foods that raise cortisol does caffeine raise cortisol does sugar raise cortisol alcohol cortisol cortisol diet foods to avoid for cortisol'],
      ['What Lowers Cortisol Levels','wellness/what-lowers-cortisol-levels.html','Wellness','what lowers cortisol levels how to lower cortisol naturally lower cortisol fast cortisol supplements ashwagandha cortisol magnesium cortisol high cortisol symptoms'],
      ['How Long Does Perimenopause Last?','conditions/how-long-does-perimenopause-last.html','Conditions','how long does perimenopause last perimenopause duration average length of perimenopause perimenopause stages early late perimenopause signs perimenopause is ending when does perimenopause start'],
      ['Can You Get Pregnant During Perimenopause?','conditions/can-you-get-pregnant-during-perimenopause.html','Conditions','can you get pregnant during perimenopause perimenopause pregnancy chances fertility perimenopause contraception perimenopause how long pregnancy over 40 risks irregular periods pregnant'],
      ['How Long Do GLP-1 Side Effects Last?','conditions/how-long-do-glp-1-side-effects-last.html','Conditions','how long do glp-1 side effects last how to manage glp-1 side effects when do glp-1 side effects start glp-1 nausea how long semaglutide side effects timeline tirzepatide side effects how long'],
      ['How to Know If You Have Walking Pneumonia','conditions/how-to-know-if-you-have-walking-pneumonia.html','Conditions','how do you know if you have walking pneumonia symptoms of walking pneumonia walking pneumonia without fever walking pneumonia test mycoplasma pneumonia dry cough tiredness'],
      ['Walking Pneumonia vs Pneumonia Difference','conditions/walking-pneumonia-vs-pneumonia.html','Conditions','difference between pneumonia and walking pneumonia walking pneumonia vs pneumonia atypical pneumonia mycoplasma pneumonia symptoms fever severity treatment'],
      ['Can You Die From Walking Pneumonia','conditions/can-you-die-from-walking-pneumonia.html','Conditions','can you die from walking pneumonia is walking pneumonia dangerous will walking pneumonia go away walking pneumonia recovery complications red flags'],
      ['How Long Does Influenza A Last?','conditions/how-long-does-influenza-a-last.html','Conditions','how long does influenza a last influenza a duration flu a recovery how long contagious influenza a fever cough fatigue timeline'],
      ['Is Influenza A or B Worse?','conditions/is-influenza-a-or-b-worse.html','Conditions','is influenza a or b worse which is worse influenza a or b which influenza is worse a b or c influenza a vs b severity'],
      ['Difference Between Influenza A and B','conditions/difference-between-influenza-a-and-b.html','Conditions','difference between influenza a and b whats the difference between influenza a and b influenza a vs b subtypes lineages hosts'],
      ['Difference Between Influenza and a Cold','conditions/difference-between-influenza-and-a-cold.html','Conditions','difference between influenza and a cold whats the difference between influenza and a cold flu vs cold symptoms fever runny nose'],
      ['Can Sleep Apnea Kill You?','conditions/can-sleep-apnea-kill-you.html','Conditions','can sleep apnea kill you can you die from sleep apnea sleep apnea death risk untreated sleep apnea dangers cpap'],
      ['Is Sleep Apnea Genetic?','conditions/is-sleep-apnea-genetic.html','Conditions','is sleep apnea genetic is sleep apnea hereditary sleep apnea family history runs in families genes'],
      ['Are Pickled Beetroots Good for You?','wellness/are-pickled-beetroots-good-for-you.html','Wellness','are pickled beetroots good for you pickled beetroot benefits salt sodium nitrates folate healthy'],
      ['What Are the Uses of Beetroot?','wellness/what-are-the-uses-of-beetroot.html','Wellness','what are the uses of beetroot beetroot benefits beetroot juice nitrates blood pressure exercise natural colour'],
      ['Does Sleep Apnea Cause High Blood Pressure?','conditions/does-sleep-apnea-cause-high-blood-pressure.html','Conditions','does sleep apnea cause high blood pressure sleep apnea hypertension resistant blood pressure cpap lowers blood pressure'],
      ['Does Psyllium Husk Go Bad?','wellness/does-psyllium-husk-go-bad.html','Wellness','does psyllium husk go bad does psyllium husk expire psyllium shelf life storage spoiled signs'],
    ];
    var closeResults = function () {
      searchResults.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
    };
    var renderResults = function () {
      var q = searchInput.value.trim().toLowerCase();
      if (q.length < 2) { closeResults(); return; }
      var matches = BRIEFS.filter(function (b) {
        return (b[0] + ' ' + b[2] + ' ' + b[3]).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 6);
      searchResults.innerHTML = '';
      if (!matches.length) {
        var li = document.createElement('li');
        li.className = 'sr-none';
        li.textContent = 'No briefs match "' + searchInput.value.trim() + '". Try another term, or browse all briefs.';
        searchResults.appendChild(li);
      } else {
        matches.forEach(function (b) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = b[1];
          a.setAttribute('role', 'option');
          var cat = document.createElement('span');
          cat.className = 'sr-cat';
          cat.textContent = b[2];
          a.appendChild(cat);
          a.appendChild(document.createTextNode(b[0]));
          li.appendChild(a);
          searchResults.appendChild(li);
        });
      }
      searchResults.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
    };
    searchInput.addEventListener('input', renderResults);
    searchInput.addEventListener('focus', renderResults);
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeResults();
    });
    document.addEventListener('click', function (e) {
      if (!searchResults.contains(e.target) && e.target !== searchInput) closeResults();
    });
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        var first = searchResults.querySelector('a');
        if (first) { e.preventDefault(); window.location.href = first.href; }
      });
    }
  }
})();
