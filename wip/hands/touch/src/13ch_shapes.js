/* How thick bodies, clothes and heads are, measured on the figures by build/touch/shapes.py, which writes this file: rings of radii round the bones, one sign a radius (a short entry names the part with the same shape), and the balls that stand for a hand. Read by 13ch_touch.js only. */
const TOUCHSHAPES = {
  signs: '#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~!',
  trunk: {
    b_biz:
      '3JRX_b^ZUNH010HNUZ^b_XRJNQSY_b_[VOKGBGKOV[_b_YSQQQTY_b_[WQOJIJOQW[_b_YTQRRTY^a^[WRNKJKNRW[^a^YTRSRTW[^[XTPLIIILPTX[^[WTRVTUWZ[YVQMGDDDGMQVY[ZWUTYXZ[^_[XQNHFGFHNQX]a^[ZXVUWZ_b_ZTOLJJJLOUZ_b_ZWUVUVY^__YUNJGGGJNSZ__^YVUVUVX^_^XUOJHHHJOTX^_]XVUVUVX[[[XUPLJJJLPVZ^][XVUUTVY^^_ZXQMJJJMQX[a_^YVTUTVYa_b^ZRMJJJMRZ^cbaYVTUUWZcdea]SMJJJMS]_decZWUTTW[fedcbUMJJJMUbcdde[WTPPSWffffeVNKJKNVeffffWSPKKMRaabcdUMIIIMUdcbaaRMKEEEIShlo[PHFFFHP[olhSIED;<ECCOZZTJCAAACJTZZOCCE<',
    b_a08:
      '3MRX_b]ZTME010EMTZ]b_XRMOPSY_b]ZUOIEFEIOUZ]b_YSPQPSW]a]ZVQMIIIMQVZ]_]WSPZY[___b_^WTPOOQWUY[][W]YZYZ]^^a^]WSPPORV^^a^]^[YYXZ[^[_][VQOOOQV[[_[ZZZXXVXY[Z][ZUPMMMPTYZ]YYXWVWUVXYY[YYSNLLLNSWX[XXWVUWUVVWWZWWRNKLKNQWXZXXVVUWVWVXWYWWQMKKKMQWXZXXWWVWVXWYXZWWQMJJJMQXZ]YYXXVWWYXZZ]YXRMJJJMRZ[^[[YYWWVXY]^a][SNKKKNS[[b^^[XVWWY]cega^TNKKKNT^bgdc]YWVVX]eedcbVNKKKNVbcdee]XVSQTXfffffVOLKLOVfffffXTQJMNS^abceTLJJJLTdccbaTNLBAFIRhkoZNGEEEGNZ^cfTIFA;<KHDOXWPGA???AGPXXODHK<',
    b_a09:
      '3QT[dea^WQJ848JQX^aed[UQRTU[cea^YSMJHJNSY]aec]VTUTU[bdb^ZTOLKLQUZ]_ba[VUWVY^bcc_[VROOOQUZ_bbb^YVXWY]abc_ZUPMNNQV[_ccc]YWXVWZ^_a_ZTNKKKNSX]aa_[XWXVWY[^__WQKHHHKQW[_^]ZWVWUVY]^a_VPJGGGIOV]a^]XVUUSTW[]a]VPKHHHKPV[_][XTSTSTVYZ^[VPLIIILPVZ^ZZVTSTSUVYZ]YVPLJJJLPVX]ZYVUSUTVXZZ^YXQMJJJMQXY^ZZXVTVUWY]^_[ZRMJJJMRZ[_^]YWUWVX[abd_[SMJIJMS]_db_[XVVVX]dcbaaUMJIJMUaabcd]XVRQSXeeddcVNKJKNVcddeeXSQLLMS_abccULIIILUccba_SMLDDFJSfikZOHFFFHOZkifSJFD:;<>CLUUQHBAAABHQUULC><;',
    b_a11:
      '2LQXab]ZULC///CLUZ^baXQLLORXab^ZWNFBABFNWZ^baXROPPSX^a^ZYRKGEGKRY[^a^XSPUTVZ[^]ZWTOLLLOUWZ]^[VWUVTVY_a^[WSNKKKNTZ]_a_YVUVUVY__^[VOHFFFHOW[]^^XVUWUWYaa_]XSMJJJLRY[[]]XVUWVWY]]]ZUQJHHGIOWZ[]^XVVWUUWZZZYTPKIIIIMUXZZ[XVVVTUWYXZXTPKIIHHKSWZYZWVVVTVXYY]ZWOIGHFFJTWYXYWVUVUWYZ[]ZVMHFFEFJWX[YYXWUVVXZ[Z]YVMHFGGHMYY[Z[ZXVWVY]__^]ZOJGGGIOX[_^a]YVVUW]dba^]SJGGGJQ^ec_]ZWVRQSXedcbaULIIILUcb_]ZXSRKLNR__abcSJHHHJSb^[XURMLDEGJSfhjZOHEEEHOZllaTJFD???CEOWVQJDBBBDJRXXQFB?;',
    b_a14:
      '3MQW_ea[RI>010?IRZ_e_WQMOPRW_ea[TLCA?ACLSZ_e_WRPQSTY_da]WPJGFGJPV[ad_YTSRTVY^ba]YRMJIILRY]ab^YVTRSUY]__[XSMJIILRX]__]YUSSRTW[^]ZVRLIIILRWZ]^[WSRUTUWZ[YWSPJGGGJQSWZ]XWTSWVWZ_ba[VPLJJJLPVZ^_^ZWUWUWY]^]YTNJIJJLPUZ^^[XTTWVWX[[[WTNJHIIKPUY^^^YWVWVXY]]]XUNIGFGINVY^^^YXVWWYZ^^^YVNHFFFHNVX]]^ZYWXXZ[__aZWOIGGGIOWYa^^ZZXXXZ[ccc]ZOHEEEHOZ]ccc[ZXVVY[eca^ZPHEDEHP[^ace[YVSSUYedb_^RIGFGIR^abdeYUSMLNTa_^]]OGEDEGO]rlfaTOMFEFISgmkXLECCCELWkmgSIFF;;DCENYWPIB@@@BIOUWNECD;',
    b_a15:
      'cadjlmbifa[XWX[agjamljcabadjlm_he_[XXX[afilmljdabadjlllhe_[XXX[_filmljdabadjlkkgd_[XXX[_ehlmljdaaacijkkge_[XXX[_ehkljica__biikkge^ZWWWZ^egkkiib_^^bghjjfd]YVWVY]dfjjhgb^^]afhiiec[XUUUX[ceiihfa]]]aehhhdbZWTTTWZbdhhhea][[_egggdaYURRRUYadggge_[[[^dgefb^WSPPPSW^bfegd^[[[^dfeea]UQNNNQU]aeefd^[[Z]cedea]TOLLLOT]aedec]ZZY[afedc^TNKJKNT^cegfa[YWWX^gfecbUNJJJNUbcefg^XWRRSYffeeeVNKJKNVeeeffYSRMMNSaabccTLIHILTccbaaSNLGFGKRgkoZOGEEEGOZokgRKGE@@?AFOWVQIB@@@BIQVWOFA??',
    b_a17:
      '3NSYab_^UNG///GNU]^baYSNNPSYab^]VOJGFGJOV]^baYSPPPSX_a^ZXRNJJJNRXZ^b_XSPXWY^ccdb]WSPPPSW]bdcc^YWXWY[bcdb]WSPPPSW]bdcb[YWVUVZ_bba^VOLLLOV^abb_ZVUXVX[aab_^VPNNNPV^_baa[XVWVX[__a^[VQOOOQV[^a__[XVWVXZ]^_ZZUROOORUZZ_^]ZXVWVXY]]_ZYTROOORTYZ_]]YXVWVYZ^^a]ZRQNNNQRZ]a^^ZYVXWZ[_^a][SPMMMPS[]a^_[ZWZY[]__b][TPMLMPT[]b__][YZY]^bdca]TOLLLOT]acdb^]YYX]_ecba_VOKKKNU_abce_]XUUX[eedcbWOKJKNVbcdde[XUPPSWaaaaaTLIIILTaaaaaWSOHHJMTda]ZPIGNGIPZ]adTMJH@@ABDJTSNNQRRRQNNSTJDB@@',
    b_pol:
      '3KSYbda[ULE111ELU[adbYSKNQSYaea]UNJEAEJNU]aeaYSQQQSYacb]VPMIHIMPV]bcaYSQRRTX]db]VQMJIJMQV]bd]XTRWXX[_a^ZSPJGGGJRX^abaZXXZZZ[_a^[UQIGHGIPU[^a^[YU[Z[]^_[XUQMKKKMRX^bca][Z^[^^bdc_[TPNNNPT[_dcb^^[_]^^acda^UROOORU^adca^^]a^^]bcd_]UQNNNQU]_dcb]^^_]^]bbc^[TPMMMPT[^bbb]^]_]^]bab_[TPMLMPT[^aab]^]^[^^ccd_]TOLLLOT]_dbc^^[][^ceedb^TOKKKOT^bdeec^[ZZ]dhgfdcUNJJJNUcdfghd]ZVVY_hd_ZVRNKKKNRVZ_dh_YVPPRWa]YVROLJIJLORVY]aWRPHGHMSglraOHFGFHOarlgSMHGAADCFO[ZTJDBBBDJTZ]OFCDA',
    b_wood:
      '3OTZbc^[ULC010CLU[^cb[TOORU[bc_]WNEB?BENW]_cc]URRRT[ac_^YQJFEFJQY^_cb[TRSRTZ_b_^ZRLHGHLRZ]_b_ZTRSRTY^_^]YQKGGGKQY]^_^YSRSRSX[^]ZWPHFEFHPWZ]^[XSRa__a_]ZYQKHKLKMRX][^_a_[_^_accbaXSNKLKMSZabbca_[[[[]_ab_[RKIIIKQ[_a__][YZYZZ]^_^ZQJIIIJQ[^_^^[ZXZYZZ]]^]ZQKJJJKQ[]^]]ZZXYYZ]^^^^YQLJJJLQX]_^_]ZXYXZ__^a_ZRLIJILRX]a_a_ZXYY[adecb[RLIIILRYacedb[XXW[cigedbTLJIJLTbdegic[WTSU]hggfeVNJJJNVefggh]USNMNTbcdefTLIIILTedccbTNLDEDISfkpZNGEEEGNYpkgSIDD;<EECMWUPHB@@@BHPUVMCCE<',
    b_med:
      '2J[afhkgbXWZ[ZWXbgkhfa[JM[[_fgjfaXWXYXWXafjgf_[[PZ[_egie_WVWXWVW_eige_[ZPZ[_dfhd^WTUVUTW^dhfd_[ZPZ[_cfgc]VSSTSSV]cgfc_[ZQZ[^cffb[URQSRRU[bfec^[ZUZ[]bfd_ZTPPQPQUZ_eeb][ZWZ[]_bc^XTRQSQRTY^dc_][ZWZ[]abc_[WNMOMNW[_cba][ZWZZ]aac_ZRMLMLMRY_caa]ZZWZZ]abc^[SMKMKMRZ^baa]ZZVZZ]bbbb]SMKKKMSY_dbb]ZZV[Zaecda_TMKKKMT]bfbb^Z[W[ZageedaTMKJKMTaefge]Z[UTZ]ffeeeVNKJKNVeefgh^ZTQPWZgghhhWNKKKNWihhhgZWPKKRXcdfgiULJIJLUjhfdcXRKDDFOXlhc^PHFFFHP^chlXOFD;<=FMRTVVJCAAACJVVTRMF=<',
    b_a11s:
      '                        OORXa_^ZWNFBBBFNWZ^_aXROPPSX^a^ZYRKGEGKRY[^a^XSPUTVZ[^]ZWTOLLLOUWZ]^[VWUVTVY_a^[WSNKKKNTZ]_a_YVUVUVY__^[VOHFFFHOW[]^^XVUWUWYaa_]XSMJJJLRY[[]]XVUWVWY]]]ZUQJHHGIOWZ[]^XVVWUUWZZZYTPKIIIIMUXZZ[XVVVTUWYXZXTPKIIHHKSWZYZWVVVTVXYY]ZWOIGHFFJTWYXYWVUVUWYZ[]ZVMHFFEFJWX[YYXWUVVXZ[Z]YVMHFGGHMYY[Z[ZXVWVY]__^]ZOJGGGIOX[_^a]YVVUW]dba^]SJGGGJQ^ec_]ZWVRQSXedcbaULIIILUcb_]ZXSRKLNR__abcSJHHHJSb^[XURMLDEGJSfhjZOHEEEHOZllaTJFD???CEOWVQJDBBBDJRXXQFB?;',
    b_ganji:
      '3QT[dea^WQJ848JQX^aed[UQRTU[cea^YSMJHJNSY]aec]VTUTU[bdb^ZTOLKLQUZ]_ba[VUWVY^bcc_[VROOOQUZ_bbb^YVXWY]abc_ZUPMNNQV[_ccc]YWXVWZ^_a_ZTNKKKNSX]aa_[XWXVWY[^__WQKHHHKQW[_^]ZWVWUVY]^a_VPJGGGIOV]^^]XVUUSTW[]e]VPKHHHKPV[_][XTSTSTVYZ^[VPLIIILPVZ^ZZVTSTSUVYZ]YVPLJJJLPVX]ZYVUSUTVXZZ^YXQMJJJMQXY^ZZXVTVUWY]^_[ZRMJJJMRZ[_^]YWUWVX[abf_[SMJIJMS]_fb_[XVVVX]dcbaaUMJIJMUaabcd]XVRQSXeeddcVNKJKNVcddeeXSQLLMS_abccULIIILUccba_SMLDDFJScnkZOHFFFHOZkgcSJFD:;<>CLUUQHBAAABHQUULC><;',
    b_ganjis:
      '                        TTU[ZXWVTSMJJJNSY]abc]VTUTU[bdb^ZTOLKLQUZ]_ba[VUWVY^bcc_[VROOOQUZ_bbb^YVXWY]abc_ZUPMNNQV[_ccc]YWXVWZ^_a_ZTNKKKNSX]aa_[XWXVWY[^__WQKHHHKQW[_^]ZWVWUVY]^a_VPJGGGIOV]^^]XVUUSTW[]e]VPKHHHKPV[_][XTSTSTVYZ^[VPLIIILPVZ^ZZVTSTSUVYZ]YVPLJJJLPVX]ZYVUSUTVXZZ^YXQMJJJMQXY^ZZXVTVUWY]^_[ZRMJJJMRZ[_^]YWUWVX[abf_[SMJIJMS]_fb_[XVVVX]dcbaaUMJIJMUaabcd]XVRQSXeeddcVNKJKNVcddeeXSQLLMS_abccULIIILUccba_SMLDDFJScnkZOHFFFHOZkgcSJFD:;<>CLUUQHBAAABHQUULC><;',
    b_run: 'b_a09',
    b_f05:
      'HHHHV[^a]RE:::ER]a^[VHHH((?LX]_a^TNDDDNT^a_]XL?(??BLW[^aaZURHRUZaa^[WLB?CBDLWZ^__]WUPUW]__^ZWLDBDDNMTWY][ZWSQSWZ[]YWTMFDDKLPUSUVWWSNMNSWWVUSUPMLJHJNSUVXXUPNNNPUXXVVSNJIIGHLPSSUTPLIJILPTUSRPLIHHGGJMOPSSOKIIIKORSPOMJGGGGHJLNORRPLJJJLPRQONLJHGGHIJLNORSROLLLOQRQNMLJHGKIKOQPQTSSROOORSSTQPQOLJKMNSUTUXWVUQQQUVWXUTUSNNHLMQUWXXXYURQRUYXXXWUQMLEDKMRXXWWWQNNNRWWWXXRMKDB@GMNSW]bSKHGHLSb]WSNMGAAA?GJT__UHB???BIU__TJG>?66EBCCCA>:76667:>ACCCBB6::::::9975433345799:::::',
    b_f08:
      'EEEERXZ]ZRH;;:FQ[^[XSEEE.%=HTY]^[TOCCCOT]_]YUH=5><AJUY[^]XTQGQTY^_[YUJA<BACJTXZ]]ZVSOSV[]][XUJCACCEKVXY]^^YVUVY^__[YVOJCFFHMRSUWXZUSSSUYYXVSQKHFFFGJMOQRRSPOONPSSSQPNJGFFFGIKLMPNLJIIIJLOQNMLIGFFEGIJKLNMJHFFFHJNOLLJIGFFEGHJKKMLJHFFFHJNONNKIGEFEGIKLLMMKJHHHJKMNLMLIGEGGHLOOMMNLLJJJLLNMMOOLHGKKNSTQPQQONLLLNOQQPQTSNKLMPVVSSSSROLLLORSSSSVVPMGHLRTTSSSRMJJJMRSSSTTRLH;>AHOVY[^OGEDEGOQSTVOHA>789>ISTTT?97779@TaaSI>98566567@A?#######?A@76566                        ',
    b_fmed:
      '11;MW^bc_VRHHHRV_cb^WM;1=NPU]effdc_[Z[_cdffe]UPNKOPU]deedc_[Z[_cdeed]UPOKOPU[ceedc_[[[_cdeec[UPOKOPU[bcccb^ZZZ^bcccb[UPOKNPTZ_bbb_]YXY]_bbb_ZTPNJNOSX]___]ZWWWZ]___]XSONHMORVZ[][YXTTTXY[][ZVROMGMNRTWYYXWVSRSVWXYYWTRNMGLNQSUVXVVURQRUVVXVUSQNLFLNPRTUWVUUQQQUUVWUTRPNLFLORRSUXVTSPPPSTVXUSRROLHMQVVTUYXUSPPPSUXYUTVVQMJMPVWUWWWWROOORWWWWUWVPMEHKQUVVVVUOLKLOUVVVVUQKH;<BIOUX]aQJFFFJQa]XUOIB<789@HRSSTJB@?@BJTSSRH@9866667;>??;76667;??>;7666                        ',
    b_f06:
      'UTWZbehiiigdddgiiihebZWTTSUYbehhhhfdcdfhhhhebYUSRQTYadghggecbcegghgdaYTRQPSX_dfgffda_adffgfd_XSPPORV^ddfedb_^_bdefdd^VROONQU[ccecb_][]_bcecc[UQNMMOTZbbc__^ZYZ]__cbbZTOMLLNRX__b]][XWX[]^b__XTQMLKMPV]]_ZZYVVWZ[[_]]VROMLKMOTYZ]YYXUUUYYY]ZYTQONOONPTWWYWWWUUUWWWYWWTPPPPONQUUVXWWWTTTWWWXVUVSRQQQQRUUVXWXWSSSWXWXVUWUQQWVVVUVXXXXURRRVZYXXWYXXWUUUUUVVVVVROPPSSSTTTTTTU                                                                                                ',
    b_f10:
      'XY_j]aehh~trrrt~hhea]l_YWX^hsacgg}urrru}ggca[j^XVW]gZabgf}trqrt}fgbaZg]WUV[eY_beeesqpqseeeb_Yf[VUUZdY_bdcdrppprdcdb_YdZUUUYbX__cabpooopbac__XbYUTTXaV]^a^^pnnnp^^a^]VaXTSSW^acfhjlnlllnljhfda^WSSSV[_bdfhjmkkkmjhfdb_]VSRRUZ]_cegikiiikigeca]ZURQQTY[^acegigggigeca^[YTQQRTY[]_bcegedegecb_][YTRPQSXZ[]_abdbbbdba_][ZXSQOPSXYZ[[]^_]]]_^][[ZYXSPOQSYZ[^_abXUVUXba_^[ZYSQMQTYYYYYYYQOPOQYYYYYYYTQKPTX[YVTRPKIJIKPa_^][XTPHLTUSVVURJEDDDEJRUVVSVTLGGLRNMLKJHDCBCDHKLMMNRLG',
    b_blouse:
      '                                                                                                                        DDFKPQSUVWSQQQSWWVTROIFDDDEHKNOQQQNMMLNQRRPOLHEDDDEGIKLNMJIGGGIKNOMLJHEDDDEGIJKMKIGEEEGILNKJHGEDDDEGHJJKJHFEEEFILNLLIGEDFEGIKLLMMKJHHHJKMNLMLIGEGGHLOOMMNLLJJJLLNMMOOLHGKKNSTQPQQONLLLNOQQPQTSNKLMPVVSSSSROLLLORSSSSVVPMGHLRTTSSSRMJJJMRSSSTTRLH;>AHOVY[^OGEDEGOQSTVOHA>789>ISTTT?97779@TaaSI>98566567@A?#######?A@76566                        ',
    b_hero:
      '3MRX_b]ZTME010EMTZ]b_XRMOPSY_b]ZUOIEFEIOUZ]b_YSPQPSW]a]ZVQMIIIMQVZ]_]WSPZY[___b_^WTPOOQWUY[][W]YZYZ]^^a^]WSPPORV^^a^]^[YYXZ[^[_][VQOOOQV[[_[ZZZXXVXY[Z][ZUPMMMPTYZ]YYXWVWUVXYY[YYSNLLLNSWX[XXWVUWUVVWWZWWRNKLKNQWXZXXVVUWVWVXWYWWQMKKKMQWXZXXWWVWVXWYXZWWQMJJJMQXZ]YYXXVWWYXZZ]YXRMJJJMRZ[^[[YYWWVXY]^a][SNKKKNS[[b^^[XVWWY]cega^TNKKKNT^bgdc]YWVVX]eedcbVNKKKNVbcdee]XVSQTXfffffVOLKLOVfffffXTQJMNS^abceTLJJJLTdccbaTNLBAFIRhkoZNGEEEGNZ^cfTIFAKKKHDOXWPGA???AGPXXODHKK',
    saree_skirt:
      'IHJOW]abaaYWWXZ^ada]YNJFHHJOX]bcbaYWWXZ_bdb^YNJFHGJOX]bcbaYWWXZ_bda^YNJFHGJOW]bcbaYXWXZ_bba]YNJFJJMQWZ^_abZXXX[aba^[WOLILKNQUWY[]^YVVWY]]]ZXUPMJLKLNQSTUVXTSSRTVWWVTRNMJ                                                                                                                                                                                                                                                                                                ',
    saree_pallu:
      '         vacb                    vbbb                    ucaa                    td__                    sd^^                    qd]                     pc^  Y[]][YYU  O        oa^  RUXYWVUQPOKM       m^[  MPTUTSPNLKKKN      k[X   PTUTTPMLJKLO      h[     STTTQNLKMNQ      f[      STUTRONPPSX     dY            P RU[     ]U               RXZ   mXR               IOV   eU                 GR   [L                  IUVSI                                       ',
    odhni:
      '          zzbv!                   xybv!                   vwct!                   !wct!                   !uds!                   !ter!                   !seq!                   !rfq!                   }qfo}                   zogn{                   wngmw                   hlfku                 ujqjeinjw               ndngcgpdp               l]mb^bk]l            emrfX][Y[jXhsqd        YcgeYRU]T[YQYfgcY       ZZWWNMMVOSLLMWYZZ       UPQPI E  K IHPRQU   ',
    dupatta:
      '         rll kms                 qlk jls                 qkj ilr                 pki hlr                 okh gkq                 ojg fkp                 nif ejp                 mh   io                 mg   hn                 lf   gn        RSU      kd   em      USTTXY     ga   bj     ZWSXVY]]    da   af     ]XVTVY^_    a_   ^c    _^XUNOU[^    cZ   Zc    ^[UQ  MSYe  lZQ   Q[l   ZSM    LSa  aR     Qb  _TL@     FPQQG       ISPPF                           ',
    stole:
      '  Zcg    qk               Zcgl   qj               Ybgk   qi                agj   ph                _gi   ph                ^gh   oh                ]eg   og                ]bf   ng                ]_e   nf                ]]c   mf                ]]b   mf                ]]b   kd                ^^b   ia                __a   c]                [^a   aW                UZ   k[                 OXcge]Q                  IPVOH                                       ',
    nauvari:
      'NNRV]cdeb^SMNMS^bddcaURNNNQV_bcda^TUUUT_bccbaVQNLMPV_abca_VZYZU_abaa_WOMKLQW^^aa__W[[[W^aa__]XQLJKQX[]^^^_XZ]ZX]a^]^ZXQKJJMUWYYY[ZUWYWUY]YYZVVLJJJIRSVUVXVRTVTRVXVUVSRIJ                                                                                                                                                                                                                                                                                                ',
    lungi:
      '_^agghfb^ZVRRSV[_begfb___^agfheb^ZVRRSV[_begeb_^^^affgeb^ZVRRSVZ_befdb_^^^afffdb^ZUQQRUZ_bedbb_^_^aeefeb]XSOOPSY_ceeda]^__aefgec]XROOORW_cded_]^                                                                                                                                                                                                                                                                                                                        ',
    lungi_half:
      'a_cjhigebYWUSTW]ccdfgebaa_cigifdaYVTSSW[ccdfgdaa__bhggecaYVTSSV[bcdeeca__^bgggecaYVSRSV[ceeeed____afffec_XSQPPSYbdeeeb^^a_aefged^WROOORXaddeea^^                                                                                                                                                                                                                                                                                                                        ',
    vest_hv:
      '                                                                                                                  e     [[[_fdeb^UPNNOPV]cceca][[]]afefb^XROOOQW_accc_][[]^acbd_]VQONNPT]_caba]][[[_aab_ZUQOONOSZ^bac_]][[Z]a_^^ZUQONMNQW]^ab^]]ZZ]^abb^^UOMMLLQX^__a^][[[]abcb_ZSNLMLMRY_b_a_^[[]^acc bZSNLMLNS]ababb^]]]_de   aVOMMMOV_d  eca^[[]c    eYPMMMPXh    d^[WWYa     [RNNNR[     aZXRRUY     YPNNNPY     YTRKLNR^    UNKKKMV    _RMLEFFJQ   YQJI IKPY   SJGD',
    bandi:
      '                                                                        ggjoqccmjfb___cfkncbqojgffimp ankea^^^bejn_bpnifffhmo  njd_]^^_ejn  onhfeehln  mjd^[]]^djm  nmheddgln  lib_[[[^bil  mlgdddfjm  kha^ZZZ^ahk  mjfdccejm   f_ZXXX[_f   mjeccceil   e^WUVUX^d   lieccbeil   d[VTTTV[c   liebbadik   dZUQRRUZd   kidaaacg    eZTQPQUZf    gca]]_e     [SPPPT[     e_]XXZ_     ]SPOPS]     _ZXSSTY     ZQNNNQZ     YTSMMNR]    VNKJKNV    ]RNKGGGIO   ]PI   IO    OIGG',
    apron:
      '^_aeil             lhea^^_aeil             lhea^^_aeh               hea_^_aeh               hea___adh               gda___adg               gda_a_adg               gda_aabd                 daabbce                 dbabbc                   bbcbd                   cbccd                   ecdce                   fcdc                     d                                                                                                                        ',
    towel:
      '                                                                                                  cdn   seb               cdm   sda               bdm   rd_               bdm   qc^               bdm   qc]               bdm   pbZ               bdm   obY               ce    naW               cf    l_                cf    k]                bf    j]                ]d    m^                W_l   l]                 Uc   YT                  TaggN               ',
    gamcha:
      '                                                                                                                                                                     cb   bf                 db   af                 db   af                 eb   af                 fa   bg                 gb   bh                 hb   cg                 fc   bf                 fb   ]d                 e]   Y_                 aY   PW                 WO    MT    SNKJKNS    UM  ',
    raincoat_m:
      'cdemsusmha[WVWXcipqsslhd delrsqmhb]YXYZcinoqqkgd dekpqplhb^YYY]cimnoojfd dejnoolhb]YYZ]chlmnmjfdcceilmmkga[XWX[bgjmmlifcbbdgjklje_XVUVY_ehkkjhecaaacfhhgaXTQQRUYachffbb__^^cfhhh_WSPOPRYageefaa^]]]aegfg^XSQPQTY_ffge_^[][]adede_YTRQRUY_cdeda][^]^_bdeaaXVRRSUYacfba_^]^^abdeecaYUSRSUYbdgddaa]__adgghecZUSSSU[ceiggca^a_bejk if]VRRRV]fi kjdb_^_cdm   j]VSRSV]j   mdc^[Z^dl   paWSRSWap   ld^ZUUX^    n^URRRU^n   j^WUNNPVbr qhZRONORYir rbVPNCDEKT_hb]QMJJJMR^fgbSKGE',
    raincoat_f:
      'MNOXeknnkc^YXYYdlpmieWRNMNOXejmlkd_[Z[]flolieWQMMMOWdhkkjfb^]^aglmkhdWQM NPWcfijjhda_achkkifcWRNNOQWbdehhgda_adhihgdaWRPNPRV[^acdda^]]adddb_[VRPNNPQUXYZ[[ZXXXY[][ZYWSPONMNRSTTVVVSRSRTVWXVUTRNNONPOSQRUUSPPPPQTUVSRSPPNONOQSSTTSSPOPOPSUUVUTQONONPQSSTTVSQPQPQSVTTTSQPNQQRUVXWWWVTSSRTVWWWXVURQTUW]]ZYYYXWUUTWXYYYZ]]WTUUYaa]Z  [XUUUX[  Z]aaZVTTW^^    ]VRRRV]    ^^WTKLPTY    ZQNNNQZ    YUPL   NV   dT     Tc   VM      MUZYOG     HOY[VM                           ',
    hero: 'BRW_eea^WME909EMW^bdeaWRSTW^edkmul]WWYbjnstse_WTSRU_kmlnpl]WUYflotttrbURPPRdnnmnpn]UTYglptsrpcXPMMPgnnnmom[TTYhmptrrobZNKKUimnnmnk[SSYimpsrrnbYKNOUhlnnmliZSRXhkprrqlaXNLLUhlnmmkhYRRXfjoqqpjbVLLMXhkmmmjhXRQWdjopqoicWMNNXgknmmihWQPVbhnopoidXONOYgjnmnihVQPT_fmopnifXONOYhjnnmgfTPORZclnpnjgYOPQZgkmolfcSONPWallomkhZQRT[gkkjie^RNMNT^jjjnkg[TSU[ekjhge[QMLMR[hijjke[UOQYajihgfZQLKLQZfghijaYQIIS[bccddWNJJJNWddccb[SIABDSZgrn]RJIHIJR]nrgYSDB=<<=NUWXSNHGFGHNSXWTN=<=',
  },
  limbs: {
    b_biz:
      'z!iii|k]Y[dnv!iiiucZWZbkptf[]k_YSW[fgd^Y]aYXOTU^[YZY]bZXNPOUUVST[eaYOIJPUXSXXXXXOIIPSVQRXb_XOKKQSUPQTa^YNJKPTRNOU^ZXLKKQWUSSVWSRIILSaWSMONNJEHQbM^^^^^IC<>=ELZdddVHB:<;CLW[_YQFA9:9BLTXXSKC=899ALRVRNGA@;==DTXTICA<<:<?JSYVJC@==:;?INOKFD@>><=>FLKGFECCA=?>EBB?@@CFA=?>A=<::9>><777;;;879=?<665:',
    b_a08:
      '!iiii!sc[]_qu!iiiobYUWamovi__fZVRU]ghfb[Z[TSNRW_][[X[[USLRRXTSSU[_YUMKLQSSSSSSSSSKMQORTVX]WTNLNNIJNSW_YUQMMHJKPTVZYVPPQJOJLNRWZUNSSOdWLLPTVUPVZcK^^^^^HB9:9CIXXXXRF@898?IUZcYOF@998>KSX[YLCA;<;ALPUVTG@@<?>DOUSOJB<<9;=GPVTOIC==9:=GHLLIHC@?;==BFEFHGBA>>@?C;:::<>?=887:86446<<;5558762229<93217',
    b_a09:
      '!!iii!te_dgwx!iiizlb[^gur{i__ib[X_eolkb[ZZYVSW^hig[UUYZXSXZe_VRTT]c]SVRV]XU]]]]]]]]USUMMOYf_RRNQVOILN[idVVUUZWNPOXc[OMMS_TIIJU_^PSSZbZMLOS[]OTXfJWWWWWE?899AHVhh[PD=788AFQWVRLB9455>AKTOJH?40/18=EPKFC;61137DIPIB@94248=CJPIB@:4248=@AHHEB?:799==<?@@@?<898;:999<>><776986446;<:5557762229<93217',
    b_a11:
      '|!iii~m^XZ^tr!iiika[UXconui_^e[WSX^jhf_ZXZZVSUYdaZWUU[]YQQRZYTRUU^cZNMLUXTXXXXXXXMLTSUPSU]b[OLLPPKJOP^dYPJKOPOJMMX^WMKJMSMGJJVZULPROcPEDHTWTPSWfFTTTTTC=565;FXacWQC<555;EPY[ULB;555>>GRRLD?50/17;DOKGB;62146BHOGB@94248=BHOGB?:5247<>@GGDA?9698<<<?AA@?;787:9899;==;666975436;<:4447762229<93217',
    b_a14:
      'z!iiiwj_]beqq!iiieZVV^glmvj_[_VTT[cfhgc]]ZSSPX[_YYZX[^XXQWUUQQRV[d^YQMOPQPRRRRRRRMOPMNPRYb^XQJJLIIOQT_^WRLLIIJLORYXSMJJIROJIMRUSLNPQcVMHLPRQGKRbHMMMMM@:455;F]^^^J=73439DVW^VH<73439GRVWSE=9465=EMSRN@:9577>NUTPG=8867:DMTUPG?9967:BIMOKHA=<9:;DHIGFEAA?>?>BFFDGCCD@<=;>?@?@?CB?997;<?>=>FC>876;',
    b_a15:
      '!iiiii!vqot!!iiiii!wq[x!!idW[i!yrav!!iZSUi!{reu!gcVRTc!|pft~a_VTVfjl]ZX^_^V______[Y]X[UUUehh^^dYWYVUYdb^[]aYRRQQRY[[WY[TRQRRU[YWTUUSND;;>PROLOPMMiiiiZIC:;;DM_lllSGA9:9AN[dffPE?8:9@Q]bjaJB@9::DR]bbXF?>8:;DVbb]OA;;89<FWcd^NB<<89<FOVWTNB==:;<EJLOPKCA>>@@EFFFIEDEB?@>A?=;=>>>?::8;<>==?CA?775;',
    b_a17:
      '!!iii!vieghwu!iiisdZZZcnrwjaag_ZWW[jkjfa__ZYRQVdbaa^]b^[PSS[XUV[_jh^RNQUSXRU^lk^RLNPSXRU^lk^RLNPTTQX]iiZPKMQLNRXYbf[MMPKMOOQR]eaPSRMSSJISYa[QSUVKWWWWWFD=>=DJVgggODB<=<CLWYb^MCA==;AOWY^]LCB:;;CLOSVVG>=9;;BOURLIB<=;=?FPUSLHC>>;=?FHNKGGC@@:;<BGLIIJIFE:99@DEBEFGFA;;:?AC@@BDDA:97<=?>>@DD?875;',
    b_pol:
      'x!iiiyi]]bgov!iiioaZY_glrwg]^j_[W]ajlhaZ]eb_SZZea_ZW[heaRUT[XYUU[hf^QLLUXYUYYYYYMLLTZ]TUZfd[POQWRTORVb_bXSWSLIOWY^]^VRPM?@A?AHLHDCCAZIBAELLGBCJdN_____LG?@?GO]]]]XLG>?>FNZbfcTJF>>=DOX[_ZMEC?AAHMTXXUH@?;@@FRYXRJD>=78;JQZXRJE?=67;JKPTQKFC@:<>GFGIMKFD@<>>B>?BD@A?=;=;<<<=>?<C=8878:<;:;DA<6659',
    b_wood:
      'y!iiiujb^_ety!iiiiaZYZesryja_dZXUY_mkjc^[[ZWUVZgfa[YY^^]TST_]VUYZcg_RQOTZUZZZZZZTQOTSVSWYdeaQMNPMKOTWdhaSLMKMKLQS^jdQNNLSONSQZfXSVXRaYOOTX^[WY_eKKKKKKIF?@>DM[[[[RJF?@?FLW]d[OGE===DMUWYSOFB<<<CLUURMHA@:<<DQYWOHB<<:;>GQ[WOHD=<9:>GIPQMHB?>:;;DIKMLICB@=@<ABBBB?BFA=?=?<:98:?=>9:8:==:9:@@=876;',
    b_med:
      '!!iii!viionw!!iiiiyllqlu!te]]i}pnpjr{f[VX]WVpnin_aXUZ_XXLNQYXWOPXb[WPLMRWWOWWWWWWLMRSWQRW^YUOKMPRTRTXc^WQLLNINLNPWXTHGEFOOHINSWSHHIM[SIINRROIKSaQdddddOH>=<HN^^^^WJC:::CHU[ccOD>655=GQW]^LB<877<GPWYXH?;798>MTYXTD=<9<=EMUYXUF>=9<<DFKTUTMBA;;<AEHORPKDA;;:ADHILKJC@::8?CFFGFHE?998>DFDDFIFA:::@',
    b_a11s:
      '|!iii~m^XZ^triiiika[UXcoriiiika[UXcoriiiika[UXcoriiiika[UXcoriiiika[UXcoED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEFTTTTTC=565;FXacWQC<555;EPY[ULB;555>>GRRLD?50/17;DOKGB;62146BHOGB@94248=BHOGB?:5247<>@GGDA?9698<<<?AA@?;787:9899;==;666975436;<:4447762229<93217',
    b_ganji:
      '!!iii!te_dgwx!iiizlb[^gur{i__ib[X_eolkb[ZZYVSW^hig[UUYZXSXZe_VRTT]c]SVRV]XU]]]]]]]]USUMMOYf_RRNQVOILN[idVVUUZWNPOXc[OMMS_TIIJU_^PSSZbZMLOS[]OTXfFXXXXLB?899@CK[[PE@=788@BFLKHB@9455>AKTOJH?40/18=EPKFC;61137DIPIB@94248=CJPIB@:4248=@AHHEB?:799==<?@@@?<898;:999<>><776986446;<:5557762229<93217',
    b_ganjis:
      '!!iii!te_dgwxiiiizlbZ^guxiiiizlbZ^guxiiiizlbZ^guxiiiizlbZ^guxiiiizlbZ^guED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEED;;>DE??ECEFXXXXLB?899@CK[[PE@=788@BFLKHB@9455>AKTOJH?40/18=EPKFC;61137DIPIB@94248=CJPIB@:4248=@AHHEB?:799==<?@@@?<898;:999<>><776986446;<:5557762229<93217',
    b_run:
      '!!iii!te_dgwx!iiizlb[^gur{i__ib[X_eolkb[ZZYVSW^hig[UUYZXSXZeig[UUYZXSXZe                                                                        JWWWWWE?899AHVhh[PD=788AFQWVRLB9455>AKTOJH?40/18=EPKFC;61137DIPIB@94248=CJPIB@:4248=@AHHEB?:799==<?@@@?<898;:999<>><776986446;<:5557762229<93217',
    b_f05:
      ']hiii!!o^WUYbckii}qka[[_a_[]db[[XVW]YXWV]ZSRQPQWPRUSUWMMGFHNIHLORXQQDDCE@?FLOXUTIED?@?FLOXUTIED?B@DKKTSQGED?IFGHHPOMGIHEPLIHJNKKEIJM]QJFHKKICEKWWWWWWWOG<977;?NZZOKG<977<@HONKIG=;:9>AHJIGGE@>>=AEJIECEDDCECEHGCA>ACDDFGGIHCA>ABCDFH?ADCA>AAABCB=>BC@?BA??????BC@=?=;<:>>?BC@=<:897<<ADDA=:84338',
    b_f08:
      'Yfiii!!saXWY[_kii|pi[VVZZ[[^dcZYUSTXVXXW]YPPNMNTORTRUWLLFFGMIIKLOVOMBBBD         B  ?>DHKUPNCAC?A@DHKSPMDAB>GABGJTPMDDCCNGEDENHGBDEI^PEAGIDCAEL]<OOOOOLG?;98:<?DFGGA8646;<>AAADA:868<;==;;>>:999;<<:88;9:::9=<=8569;:=CA>==846:<;=B?:9;979;>>AA@976558<=;===75323589888:74001456334778311763.-.2',
    b_fmed:
      'p!iiiiiiigfhs!iiii!tiijlffbbgtfc[]^bdb]]cg_[WXZ__YWZ_cXXNOPXYPOUWbYVIIHP         IG MGJSR]WTMKJKPJKOMWUSMKJKKHIJISPPHHFFPNLIIOLG@AAI[RLIKPLI@BFU8CVVVVMH@975:=P^^OJHC:76=@MWOIHEH>::A;==;DEBGB>=;<<:88;9:::9=<=8569;:=CA>==846:<;=B?:9;979;>>AA@976558<=;===75323589888:74001456334878311763.-.2',
    b_f06:
      '{!iiii!!mlju{!iiii!!mlju!i]_fi!~mnkx!i[Y^i!zlml{!iQOPi!xkVo!!iPOQi!vkjN!SKHJOZ!ukKMQSKHJOZ!ukKMQPIHLOXZYNKLMIGFJLUXRJHGFLJFEGPRLDCCGOG>;ADKHBDHN M   X      BDS^^U^^^^^^DDO]VQROB===FFOWRMNJ@=>AHHOSMGHE@>@BOLROHAB@?ACJONROHACA?ABJIFKQJDGDABCFHDJPJGJFBBCDHFKNJGJE@><BGHLNKIIC;;:AFKNPNJF@9:9@',
    b_f10:
      '!!iiiii|kdb!!iiiiiiimdb!iiiiiiiilhdo!iiiiiizkjfr!iiiii!vkmfu!iiiii~sikfxiiiiiiiiiifziiiiiiiiiifziiiiiixmghi{iiiiiivjffm|iiiiiivgeer}ii213itecdu}_______VHCDHRmmmmm^UGBBFRiiiiiZSFABGOcccccUNEBCGP[[[[[PIDCDHXXXXXUJECEGOWWWWWTJEDEGNQXG@AXMIFFHKO^^^^ZOKFFGJO[###[NIBCDIOZ/--^MF>>?GHW@<=hIA888B',
    b_blouse:
      '                                                                        @:2138@@@@@@@:2138@@@@@@@:2138@@@@@@@:2138@@@@@@@:2138@@@@@@@:2138@@@@@@<OOOOOLG?;98:<?DFGGA8646;<>AAADA:868<;==;;>>:999;<<:88;9:::9=<=8569;:=CA>==846:<;=B?:9;979;>>AA@976558<=;===75323589888:74001456334778311763.-.2',
    b_hero: 'b_a08',
    saree_skirt:
      'et    !wf^Z_gx   !!qfb^ej!   !{l_^]gm!   !vfYYZgp!   !qaUVZgu!   {m[QTYiu    {m[QTYiz    vjYOSYl!    sgZMRZn!    qeZMP[q!    obWKN[r     l]THL[s                                                                                                                                                ',
    saree_pallu:
      '      !           !           !           !           !!         !!!          !          !!                                                                                                                                                                                                     ',
    odhni:
      '                  !           !           !                                                                                                     K     YOFB@EA    QMH@<;=     Q                                                                                                                  ',
    dupatta:
      '       !           !           !           !          !!                                                                                                                                                                                                                                        ',
    stole:
      '!      !  uz!      !  y{!      !   !!      !   !       !                                                                                                                                                                                                                                        ',
    nauvari:
      'u{    !tb]akw!   !{qdcemx!   tvsgfhot!   qrpigipu!   nmjjggqly   lggjcblly   lggjcblhba  hffecbf                                                                                                                                                                                                ',
    lungi:
      '!    !}oehm~!    !!odgn|!    !!nchky!    !!mefgu!    !!kcbdr!    !!ja_bo!     !ja_bo!     !faads!     !b_bev     !{_[_gy     !w][fk|     !rZ]fel                                                                                                                                                ',
    lungi_half:
      '!    !}rliq!!    !!shio}!    !!uhim{!     !wihly!     !xihkw!          t      !u                                                                                                                                                                                                                ',
    bandi:
      '      !!~eh!                                                                                                                                                                                                                                                                                    ',
    apron:
      '!         x!!         u~!         q{!         nw!         js                                                                                                                                                                                                                                    ',
    raincoat_m:
      '!     !|z}!!!     !}|!!!!    !!z!!!!!    !!w!!!!                                                                                                a     YIBGIP]g   bWQIGGTYciig^TLEDFPR]dc^ZQHA@BLQWc^XULIBCFKUY^ZTRNFDGKQT]_ZURLFEGJPPSYXVSPLHJLNNOQSSRPMIIIMKKKLNOPP  HKJIFFIO     G  I         ',
    raincoat_f:
      't!    !!umknv!    !!ytstx!   !|wyxxxw!   !trwxzv                                                                                                N     ^YQMJKKNRSZZYSLIFHKLPRSSTSLJGIJMNKMNOOKKJJLMLKIIMJKJMLQOKJGHKMMQVUQPKJFGKNMQTSNKKJHJLNOQSRKHGGHJMOMMOOHFDEFGK   KLJHDCF                   ',
    hero: 'u!iii{mfcadm|!iiiod_^ahux!mdcg_ZY]erophc^_^ZXY^khda]]cc_WUXe]XXY^fiaTRTWZXX^^^^^VRTWTWUW]ihaRNORNMQU[gkbTOONLMOQVbkdROONRQORS]gZTVZTcXOPSZ_]YZbhPoaaaWIC>=?FTfbbbaOE=<?JUlfn]cNA669FUff^V]PF=<@KFRZTNF?8446=JQWOGD=747<BISVOGD=747;AGIRRNJG@<=?DCCGHGHFB=<=A=<==?BB@:9:=97558=>=767988333:=:3227',
  },
  head: {
    h_biz:
      '                                                CCBEGLO           OLGEBCPLFEHKMQUY     YUQMKHEFLpmbPIKMNPTVUWUVTQNMKIPbmsng^WPOPRTVXYXVTRPOPW^gn{lkd[WX[X]cegec]X[XW[dklvjjd]Y[cbhmoqomhbc[Y]djjnnlbZ[^agnrtutrnga^[Zblniig_[^adgmqtutqmgda^[_gi__^ZYZ[_bgkoookgb_[ZYZ^_^[XNMLLMPRW[[[WRPMLLMNX[                        ',
    h_a08:
      '                                                CCBEGLO           OLGEBCKIEEGJMQUY     YUQMJGEEIpk[PIJMORTVTUTVTROLIIP[ktngZTQPQSTSRSRTTSQPPT[gnvnlbYV]UXZ[]^][ZXU]VYblnzkkc[YY_]adfgfda]_YY[ckkromcZYY[aehhiihea[YYZcmonniaYYZ]^beghgfc^]ZYYained_WSSZVVY[]^][YUUYSSW_dbaZRUNNUKLSQRQSKJWNNJSXd####5%)           )%3###',
    h_a09:
      '           ! !                                  ==>BFKPZ         ZPKFB>=DCABDFINUXZ   ZXUNIFDBACliZMHHJLQUW!! XUPLJHHMZinjf]UQOPUcflvlfcUQPQU]fjujkc[X^X_mooqoom_X^X[dkjngkf^Z]cgrstttsrhc]Z^fkgkjje^^adkrstutsrkda^^ejjfff^Z[]bimpprqpmic^[Z_ff[YWVUXY[^cdfgfdc^ZXWUVWYUTMMOJTIJMJKLKJMJIHKGIHS :+(&&&&&(*             ',
    h_a11:
      '                                                CCBD                EDACGECCEGI           JHEBCEmiZKFHHJMOQQ QQPMJHHGM]kqkf[RKKKMNONONNNMKKLR[glrkkaXVRRSWWXXXWWSRRWW_kkrjjbZYWX]___a__^[XWYZbjjkklbZZ]]accddccba^]ZZalkiig^YYZ[^aaccba_^]ZYX^fida[USSSTTVWWXWVUSTSSSU[aLHCA@??>?BAABA@?>=>>?ACH                        ',
    h_a14:
      '                                                CCAEHLP           PLHEACMJGEGJLQU       UQLJGEGJmgZPKJKLOSUTUTVSOLKJJQZhqmg]UPMMPSTTVUUSPMMPU]gm|mlbYVR]W]_aba_]W]RVYblmuhkcYXY]^adefeda^]YXYckhonmbYWY]adfghgfda]YWYbmniid]WVX[^accdcca^ZWUV]diYXVROPQRTWVVVVVWSRQOORWX778899:;988888889<;99887                        ',
    h_a15:
      '                                                DCBD                 DBCNJFFHJM           MJHFFJsobRNMOPRTVUVUVTRPOMMSbouoh^WTRRZ_cdgdcaZRRTW^ho!mkdZWZTcgijljigcTZWZdkmwkie]YVagjlmnmljgaVY]eikonmd][^cgjlmmmkjgc^Z]dmniiga]^acfkmmmmlida^[[agidcb_[[]aeklllllic^ZXY[adXWXWWWYZZWSQPPRUXWVTTUVW                        ',
    h_a17:
      '                                                CCBEHKNV         VNKHDBCHGECEILNSX[[[[[YSNLIECEGigXKGHJLOQQOPOQQPLKHGKXgmidYQLLMPPNMNMNPPMLLQYdiqjj_WTRRTTRQRRRTTRRTW_jjsjjcZYWWZ[ZYYZZ]ZWVYZcjjkllc[Z^]_ccbabbc_]^Z[cllhhgac^[]accbaacca[ZY[aghgit^[ZXYXXXXVWXXXVUUV]ng!!QPPOONJGGFFFFEFGIKMPQQ                        ',
    h_med:
      '                                                DCBEHLQZ         ZQLHEBCKIFEGJMRWYYXXXYYWRMJGEFIqm^NJLNOQSUSTSVTQONLJN^msngZTQOPUdefhfedWQOQTZgnzlkaXWZYinrsusqohYZWXaklujkbZ[ehqsxy{yxsqhf[Zbkjmml_]^ciovxyzyxvqkfac_lmhhkd^]_ehrttuttrmkfcdiehnnmd]Z[]cehkljgfda_^_cblXWTNJIJJKMMONMHEA@AABENU                        ',
    h_pol:
      '                                                DDBD                 DBDKIFEHJM           MJHEFInk^NIJMORTTSSSTTROMJIN_knjg[SNNPRRRRRRRRRPNNS[gj~kjbWUZSXZZYZYZZXS[VXbjkvikbYXV_acbbcbbcbaWYZckinlka][]bdghgigfgeb]]]almzymdbaabfgiijiihfba_admzhigb__abfimnnmmifba^^bfidec_^^abdfeccceeca_^]_ce                        ',
    h_poln:
      '                                                DDBD                 DBDKIFEHJM           MJHEFInk^NIJMORTTSSSTTROMJIN_knjg[SNNPRRRRRRRRRPNNS[gj~kjbWUZSXZZYZYZZXS[VXbjkvikbYXV_acbbcbbcbaWYZckinlka][]bdgeefefgeb]]]almklha[[]_ceddeddec_][[ahlbc_XVUVWZ[ZYZYZ[ZWVUVX_cFDCDDCBBCEDDEDDECBBCDDCD                        ',
    h_wood:
      '                                                CCBEHLN           NLHEBCHGECEIKN         NKIECEGigXKGHJLOSTRSRTSPLKHGKXgmidYQLLMQRQPQPQRPMLLQYdiqjj_WTRRTUTUUUTUTRRTW_jjsjjcZYWWY[babbb[YWVYZcjjkllr[Z^[_cfdcdfc^[^Z[rll!yoea^]]adfeeeec][[^beo!___^^ZYXY]]YYY[^WUWY^^__ONOPPNNIDBBBCCBHKLNRSQON                        ',
    h_mx1:
      '                                                CCBEGLO           OLGEBCPLFEHKMQUY     YUQMKHEFLni[OIKMNPTVUWUVTQNMKIO[irng[UPOPRTVXYXVTRPOPU[gnymlbYWX[X]cegec]X[XWYblmwikcZY[cbhmoqomhbc[YZckipombZZ^agnrtutrnga^ZYbmokkg_Z]adgmqtutqmgda]Z_gk__]ZYZ[_bgkoookgb_[ZYZ]_^[XNMLLMPRW[[[WRPMLLMNX[                        ',
    h_mx2:
      '                                                DCBEHLQZ         ZQLHEBCKIFEGJMRWYYXXXYYWRMJGEFImj]NJLNOQSUSTSVTQONLJN]jplf[TQOPUdefhfedWQOQT[flvkkbYWZYinrsusqohYZWYbkkujjc[Yehqsxy{yxsqhfY[cjjmmlc[]ciovxyzyxvqkf^cclmhikd^]_ehrttuttrmkfbdiginnmd]Z[]cehkljgfda_^_cblXWTNJIJJKMMONMHEA@AABENU                        ',
    h_mx3:
      '                                                CCAEHLP           PLHEACMJGEGJLQU       UQLJGEGJol_PKJKLOSUTUTVSOLKJJQ_lplg]UPMMPSTTVUUSPMMPU]gl}kkcYVR]W]_aba_]W]RVYckkvjjcZXY]^adefeda^]YY[cjjnmlb[YY]adfghgfda]YX[blmjkg_WVX[^accdcca^ZWVW_gkYXWROPQRTWVVVVVWSRQOORWX778899:;988888889<;99887                        ',
    h_mx4:
      '                                                CCBEGLO           OLGEBCPLFEHKMQUY     YUQMKHEFLnk^OIKMNPTVUWUVTQNMKIO^kplf[UPOPRTVXYXVTRPOPU[gl|kjcYWX[X]cegec]X[YWYcjktikd[Y[cbhmoqomhbc]Y[djimlkb[[^agnrtutrnga^[[bkliig_[^adgmqtutqmgda^[_gi__]ZYZ[_bgkoookgb_[ZYZ]_^[XNMLLMPRW[[[WRPMLLMNX[                        ',
    h_mx5:
      '                                                CCBD                EDACGECCEGI           JHEBCEmj]KFHHJMOQQ QQPMJHHGM]jplf[RKKKMNONONNNMKKLR[flwkkbYWRRSWWXXXWWSRRWYbkkujjc[YWX]___a__^[XWY[cjjmmlc[Z]]accddccba^]Z[clmiig_YYZ[^aaccba_^]ZXX_gida]USSSTTVWWXWVUSTSSSU[aLHCA@??>?BAABA@?>=>>?ACH                        ',
    h_mx6:
      '                                                DCBEHLQZ         ZQLHEBCKIFEGJMRWYYXXXYYWRMJGEFIpm^NJLNOQSUSTSVTQONLJO_msmg]TQOPUdefhfedWQOQT]hn{lkbYWZYinrsusqohYZWXbklukid[Yehqsxy{yxsqhfZ[dikmmlc[^ciovxyzyxvqkf_cclmhikd]]_ehrttuttrmkfbdiginnmd]Z[]cehkljgfda_^_cblXWTNJIJJKMMONMHEA@AABENU                        ',
    h_f05:
      '                                                11147;?E         E?;7411:9778:<@GOSU USPG@<:8779b]NCVUW]iinnonmif[RK@CN]fa[RZ_bfkortuurnmcWJNT[apabWQacgkrtvxwuqog^RUYbadk^b[aedhoutuuupnjfcZ[^Zcckda_aaegnlppqkjhfeaXacekid_YYZ[_heihiddb__cWY[_bd[MLLMQVYY[[[VTSRRYNPX?>43100125=AFC=53111=3>?                        ',
    h_f08:
      '          !!!!!!                 !!!!!!!        //037b=Ey~!!!!~{wm=a^30/55446_cfpvz}~}zuqhbc_445a]PFA^adkpvz!z!pmjbd_FP]c^[SL]adimsxzx{mjibc]S[^oaaYQ]bcgkquwuzlhiab[ZaacY^Y[_ccdhorurojfccaad^YccbY[[a[_fkopnkhebb^_chcgaYYVUXVZbghihfe^[ZXY_ehYWMNLIJKQX[[][YVSOPNNRW[0.-,-./027DEEEE>:7433200                        ',
    h_fmed:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678^YOEAABEIOQSSSQOIECAAEPZc_ZSOMKKNUZ^_^ZUNKKMOSZ_k^_ZUTVZW_f    _WZVTUZ_^]X^[WVW^_e!    e_^WVW[^X^^_ZVWZ^bg!    gb^ZWVZ_^XXYWSTVX]d!    d]XVTSWYXOPQMLMMOSZ_!  !ZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fx1:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678b]SEAABEIOQSSSQOIECAAES]d_]SNLKKNUZ^_^ZUNKKMNT[_pbbYQRUZW_f    _WZURSZbbdZ^ZUTW^_e!    e_^VPUZ^ZccaYUWZ^bg!    gb^ZVTYacZZYVSTVX]d!    d]XVTSVYZOPQMLMMOSZ_!  !ZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fx2:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678b]PEAABEIOQSSSQOIECAAEP]ea^TNMKKNUZ^_^ZUNKKMNU^apabZSRUZW_f    _WZUQTZbaeY^YRRV^_e!    e_^WTOZ^YbbaXRUZ^bg!    gb^ZWTXabYYYVRTVX]d!    d]XVTSVXYOPQMLMMOSZ_!  !ZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fx3:
      '                                                11147;?E         E?;7411:9778:<@GOSU USPG@<:8779a[QCVUW]iinnonmif[RK@CR[d_[SZ_bfkortuurnmcWJNS[_nabZSacgkrtvxwuqog^RTZbabk^b[aedhoutuuupnjfbVZ^Ybbkda_aaegnlppqkjhfe^Zabekid_YYZ[_heihiddb__cWYZ_bd[MLLMQVYY[[[VTSRRYNPX?>43100125=AFC=53111=3>?                        ',
    h_fx4:
      '          !!!!!!                 !!!!!!!        //037b=Ey~!!!!~{wm=a^30/55446_cfpvz}~}zuqhbc_445b]OEA^adkpvz!z!pmjbd_FO]e_]TM]adimsxzx{mjibc]T]_o_bZT]bcgkquwuzlhiab[Zb_cY^Z[_ccdhorurojfccaad^YaaaX[[a[_fkopnkhebb^_chagaYYVUXVZbghihfe^[ZXY_ehYWMNLIJKQX[[][YVSOPNNRW[0.-,-./027DEEEE>:7433200                        ',
    h_fx5:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678b^QEAABEIOQSSSQOIECAAEQ^e_^TNMKKNUZ^_^ZUNKKMNT]_pbbZSRUZW_f    _WZUQSZbbeY^YTQV^_e!    e_^WTTZ^YccaWSUZ^bg!    gb^ZWUXacZYYVRTVX]d!    d]XVTSVYYOPQMLMMOSZ_!  !ZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fx6:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678a]PEAABEIOQSSSQOIECAAEP]d_]TNMKKNUZ^_^ZUNKKMOT]_n_bZTRUZW_f    _WZUQTZb_cY^ZSRV^_e!    e_^WTOZ^Yaa_YSUZ^bg!    gb^ZWTYaaYYYWRTVX]d!    d]XVTSVXYOPQMLMMOSZ_!  !ZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fmedn:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678^YOEAABEIOQSSSQOIECAAEPZc_ZSOMKKNUZ^_^ZUNKKMOSZ_k^_ZUTVZW_fjkjf_WZVTUZ_^]X^[WVW^_emprpue_^WVW[^X^^_ZVWZ^bgnrrrxgb^ZWVZ_^XXYWSTVX]djmopld]XVTSWYXOPQMLMMOSZ_n  cZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fx2n:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678b]PEAABEIOQSSSQOIECAAEP]ea^TNMKKNUZ^_^ZUNKKMNU^apabZSRUZW_fjkjf_WZUQTZbaeY^YRRV^_emprpue_^WTOZ^YbbaXRUZ^bgnrrrxgb^ZWTXabYYYVRTVX]djmopld]XVTSVXYOPQMLMMOSZ_n  cZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_fx6n:
      '                                                00148;@G         G@;841088768;?CIQSUTUSQIC?;8678a]PEAABEIOQSSSQOIECAAEP]d_]TNMKKNUZ^_^ZUNKKMOT]_n_bZTRUZW_fjkjf_WZUQTZb_cY^ZSRV^_emprpue_^WTOZ^Yaa_YSUZ^bgnrrrxgb^ZWTYaaYYYWRTVX]djmopld]XVTSVXYOPQMLMMOSZ_n  cZSOMMLLQP++,-12369>FHHHF>96321-,+                        ',
    h_f06:
      'qsv        !!!!      ymlkkm        ~~!!      kdl]^aae      ||}!!    sai_fd[VS_fm !!z{z~!!!~zagadc^e^YX]guz!z{y{!!|zgfaf^ea^c^[]amu!{{z{{zxhgdd^apabba^_bkt|{{zzxvkhfabbafZ^Ya_achtyz{yyuthfb_Y^Zbba[[^_bfntuwuspfc^[YZabZZ]XVY[]ahmopnlic[YWUW]YRRQPNPQRUY^bdb^WTQPPNPQR5445443469:=D>;:64445644                        ',
    h_f10:
      '                                                                        554468=           =86445b]SH@@A           A@@HS]d_]TNKM           MLNT[_pcbYRR             RSZbcdZ^ZU               UZ^ZccaY                 Yac[[Y                    [                                                                        ',
    h_hero: 'h_a17',
    hero: '                                                EEDEF               FEDEQNHGJJKM        OLKJJGHNqocSKLNOPSSSSRSSPOMLKScosng^YSQQRTVXYXVTRQQSY^go|ljcZXY]X]cefec]X]YXZcjlvjkd[Y[cbfjlmljfbc[Y[dkjnnmb[YZ^cdghihgdc^ZY[bmnhig^WVWZ]_bbcbb_]YWUW^giUUTOLLMOQRRSSSRRPOMLLNUU                                                ',
  },
  belly: {
    m: 'Q/-.---,.--J0J--.,---.-/..//...-/.0...0./-...0/.34652000214212412000145489<:642255743476622469;9??BA<:65777545866468<@B?CEGE@;8377632366659;?EGFGHJHB>955551/14455:=BHKHIIKJC<834430.024538<BILIHHJIB;63422/-/23436;AHKHDDFD>841211.-.113157>CGD??A>942010/-,-/010249>A?::;9610/0//-,-//0/0169;:66763/..///,+,///--/367633530-+,..-,+,-..,,,03530110-----,,***,,-----011,-.,++++,**)()**,++++,.-)***+++++((&%&((+++++***%&&(*.-,*&%%#%%&*,-.*(&&####%*.,)%#####%),.*%###',
    f: '37]61.----7/U09----.16]6IQ000/...103h301.../000Q1343110/023292320/012343989734212554245521135798BCBE;852465424664258;>>DFDEC@=8466841586548>@CEDHHKHC=8245520265427=CHJHJJLIE>613531/135316>EILIIIJHD<61122/./22115<DHJIEEFD@940011.-.110/39@DFE??@>;62///0-,-0/./36;>@?9:<;730..//-,-//..037:<:978741/-../,+,/..-/1478765752.,+,..+++..,,,.257568861++++-,***,-++++1688/330-    +)((()+    -033)*)**+++,)(&&&(),  +**)*%%&&&(+*(%%%%%%%(*+(&&&%                        ',
  },
  hand: {
    m: [
      [25, 0.5961, 1.0202, 0.112, 0.0239],
      [26, 0.587, 1.0058, 0.1375, 0.009],
      [27, 0.5895, 0.9745, 0.1532, 0.01],
      [27, 0.5903, 0.9593, 0.1599, 0.0086],
      [28, 0.6343, 0.9792, 0.1327, 0.0098],
      [29, 0.6503, 0.9502, 0.1439, 0.0086],
      [30, 0.6576, 0.9284, 0.1501, 0.0072],
      [30, 0.6614, 0.9147, 0.1536, 0.0062],
      [31, 0.643, 0.975, 0.1107, 0.0108],
      [32, 0.6601, 0.9384, 0.1219, 0.0091],
      [33, 0.6674, 0.912, 0.1297, 0.0077],
      [33, 0.6692, 0.8965, 0.1336, 0.0067],
      [34, 0.6433, 0.9736, 0.089, 0.01],
      [35, 0.6567, 0.9392, 0.0971, 0.0083],
      [36, 0.6618, 0.9163, 0.104, 0.0073],
      [36, 0.6634, 0.9033, 0.108, 0.0063],
      [37, 0.6374, 0.9719, 0.0663, 0.0078],
      [38, 0.6414, 0.9399, 0.0737, 0.0068],
      [39, 0.6424, 0.9251, 0.0775, 0.0062],
      [39, 0.6434, 0.9145, 0.0801, 0.0053],
      [9, 0.6021, 1.019, 0.0651, 0.0185],
      [9, 0.6013, 1.0209, 0.082, 0.022],
      [9, 0.5984, 1.0213, 0.0992, 0.0235],
      [9, 0.5936, 1.0204, 0.1164, 0.0234],
      [9, 0.6235, 0.9887, 0.0688, 0.0147],
      [9, 0.6235, 0.9914, 0.0868, 0.0183],
      [9, 0.6217, 0.9928, 0.1049, 0.0204],
      [9, 0.6193, 0.9937, 0.123, 0.0189],
      [9, 0.5856, 1.0482, 0.0893, 0.0215],
      [9, 0.5901, 1.0397, 0.0658, 0.0215],
    ],
    f: [
      [25, 0.5348, 1.0353, 0.0611, 0.022],
      [26, 0.5241, 1.0238, 0.0878, 0.009],
      [27, 0.5288, 0.9867, 0.1069, 0.0076],
      [27, 0.5295, 0.9728, 0.1133, 0.0061],
      [28, 0.5611, 1.0068, 0.0805, 0.012],
      [29, 0.5875, 0.9635, 0.0984, 0.0068],
      [30, 0.5936, 0.9428, 0.1046, 0.0058],
      [30, 0.5977, 0.93, 0.1081, 0.0048],
      [31, 0.5722, 1.0045, 0.0631, 0.012],
      [32, 0.5964, 0.9529, 0.0779, 0.0076],
      [33, 0.6025, 0.9262, 0.0854, 0.0063],
      [33, 0.6045, 0.913, 0.0888, 0.0053],
      [34, 0.5735, 1.0004, 0.0405, 0.012],
      [35, 0.5936, 0.9517, 0.0553, 0.0066],
      [36, 0.5974, 0.9311, 0.0613, 0.0057],
      [36, 0.599, 0.9196, 0.0654, 0.0051],
      [37, 0.5727, 0.9876, 0.026, 0.0069],
      [38, 0.578, 0.9548, 0.0328, 0.0051],
      [39, 0.579, 0.939, 0.0358, 0.0042],
      [39, 0.5804, 0.93, 0.0386, 0.0036],
      [9, 0.5371, 1.0368, 0.0254, 0.0154],
      [9, 0.5349, 1.0384, 0.0384, 0.0178],
      [9, 0.5322, 1.0395, 0.0514, 0.0188],
      [9, 0.5281, 1.0399, 0.0645, 0.019],
      [9, 0.5575, 1.0061, 0.0277, 0.013],
      [9, 0.5566, 1.0089, 0.0427, 0.0161],
      [9, 0.5551, 1.0113, 0.0576, 0.0172],
      [9, 0.5509, 1.012, 0.0726, 0.0183],
      [9, 0.5197, 1.0651, 0.0421, 0.0165],
      [9, 0.5246, 1.0568, 0.0206, 0.0165],
    ],
  },
};
