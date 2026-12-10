# 04 DADOS CADASTROS CONFIG

Base real restrita; não inserir em frontend ou Git público. Exportação de valores sem alteração. SHA-256 XLSX: 39deae5b9584ae92ef33079ece6f23d994b5c590901dd4b91734fe2dbd2d2ac1

Formato JSONL: metadados de aba; linhas row/values preservam número físico, posição, todos os valores, nulos e JSON interno. Em VERSOES as partes dividem linhas sem repetir cabeçalho; reunir e ordenar por row. Hash da aba completa consta em todos os metadados.

## Página1
```jsonl
{"sheet":"Página1","excel_max_row":1,"excel_max_column":1,"state":"visible","header":[],"nonempty_rows":0,"data_rows":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","part":"INTEGRAL","part_rows":0}
```

## CONFIG
```jsonl
{"sheet":"CONFIG","excel_max_row":1000,"excel_max_column":2,"state":"visible","header":["chave","valor"],"nonempty_rows":19,"data_rows":18,"sha256":"0dc12a00f6c83eb51386230a234cf814d0913e7f553e39fd5efad73abed4862c","part":"INTEGRAL","part_rows":19}
{"row":1,"values":["chave","valor"]}
{"row":2,"values":["instalado_v0.3","SIM"]}
{"row":3,"values":["versao_inicial","VP-AD01658C8F794F22AB66"]}
{"row":4,"values":["fonte","ABT 0478 - OUT 2026.pdf / inventário v0.2 - rascunho"]}
{"row":5,"values":["P036_COMPARTIMENTOS_ABT0478","[]"]}
{"row":6,"values":["P043R1_BASE_LIMPA","SIM"]}
{"row":7,"values":["P043R1_ORIGEM_DEV","1ff2bb9EdKwCBBMMtFsm3jBmS9szIuXTMQJxWDnj3QWQ"]}
{"row":8,"values":["P043R1_FOTOS_RAIZ","1RqfgtfUP28rFzHD1Cz7jOsRhF2DxPmxS"]}
{"row":9,"values":["P043R1_FOTOS_OFICIAIS","1eU5lSCUCjrTBTvAnvFm5mt3tcVUAyVKe"]}
{"row":10,"values":["P043R1_FOTOS_EVIDENCIAS","1jwp4OL68VA1eCemSzIg8y5iNNxTP_qLZ"]}
{"row":11,"values":["P043R1_GERADO_EM","2026-11-03T03:36:31.827Z"]}
{"row":12,"values":["P048_MIGRADO_ABT0478","VER-D08D5300E24B423E831D"]}
{"row":13,"values":["P048_MIGRADO_ABTS0216","VER-952D13ED66E041BC9D2A"]}
{"row":14,"values":["P048_MIGRADO_ASL4676","VER-329A4249981042CC9888"]}
{"row":15,"values":["P048_MIGRADO_ASF6143","VER-8F871BFA17C5414B8545"]}
{"row":16,"values":["P048_MIGRADO_UR3579","SEM_ALTERACAO"]}
{"row":17,"values":["P048_MIGRADO_SAO","VER-7B6DD7AC441A47A48531"]}
{"row":18,"values":["P056_ORDEM_UNIDADES","[\"ABT0478\",\"ABTS0216\",\"UNI-A18F5E4902B74A84884D\",\"ASL4676\",\"ASF6143\",\"UR3579\",\"UNI-1BA4DDAA6FBF4547AF25\",\"SAO\",\"UNI-F5492DC51BC84BDEAC0B\"]"]}
{"row":19,"values":["P036_COMPARTIMENTOS_UNI-A18F5E4902B74A84884D","[\"1\"]"]}
```

## MC037_UNIDADES
```jsonl
{"sheet":"MC037_UNIDADES","excel_max_row":1000,"excel_max_column":8,"state":"visible","header":["id","nome","categoria","materiais","viatura","ativo","criado_em","atualizado_em"],"nonempty_rows":9,"data_rows":8,"sha256":"afe5a299a552b80af15e0a053ee41e514c27f799bf255eebeab78ebdd9ccc123","part":"INTEGRAL","part_rows":9}
{"row":1,"values":["id","nome","categoria","materiais","viatura","ativo","criado_em","atualizado_em"]}
{"row":2,"values":["ABT0478","ABT 0478 (HMG5283)","OPERACIONAL","SIM","SIM","SIM","2026-11-22T15:45:38.609Z","2026-11-22T15:45:38.609Z"]}
{"row":3,"values":["ABTS0216","ABTS 0216 (SYZ0C16)","OPERACIONAL","SIM","SIM","SIM","2026-11-22T15:45:38.919Z","2026-11-22T15:45:38.919Z"]}
{"row":4,"values":["ASL4676","ASL 4676 (QXW4G76)","OPERACIONAL","SIM","SIM","SIM","2026-11-22T15:45:39.210Z","2026-11-22T15:45:39.210Z"]}
{"row":5,"values":["ASF6143","ASL 6143 (QXW6B43)","OPERACIONAL","SIM","SIM","SIM","2026-11-22T15:45:40.310Z","2026-11-22T15:45:40.310Z"]}
{"row":6,"values":["UR3579","UR 3579 (SHR3F79)","OPERACIONAL","SIM","SIM","SIM","2026-11-22T15:45:40.834Z","2026-11-22T15:45:40.834Z"]}
{"row":7,"values":["UNI-F5492DC51BC84BDEAC0B","Materiais disponíveis","NAO_VEICULAR","SIM","NAO","SIM","2026-11-22T16:59:07.368Z","2026-11-22T18:02:19.973Z"]}
{"row":8,"values":["UNI-1BA4DDAA6FBF4547AF25","TPO 01280 (QXW1C80)","OPERACIONAL","SIM","SIM","SIM","2026-11-22T18:04:57.397Z","2026-11-22T18:04:57.397Z"]}
{"row":9,"values":["UNI-A18F5E4902B74A84884D","ABTF 0784 (UVZ0H84)","OPERACIONAL","SIM","SIM","SIM","2026-12-07T17:57:28.396Z","2026-12-07T19:35:26.905Z"]}
```

## MILITARES
```jsonl
{"sheet":"MILITARES","excel_max_row":1000,"excel_max_column":3,"state":"visible","header":["id","nome","ativo"],"nonempty_rows":40,"data_rows":39,"sha256":"fad8412167179dd71cf1d095755abf5c7561f645013d577940b255f7f0092883","part":"INTEGRAL","part_rows":40}
{"row":1,"values":["id","nome","ativo"]}
{"row":2,"values":["MIL-63A59055C61D46AA8B90","1º SGT BM Wellington Nascimento AMORIM (136.267-2)","SIM"]}
{"row":3,"values":["MIL-B35AA80048554572B137","1º SGT BM QPR Marcio LOPES da Silva (123.385-7)","SIM"]}
{"row":4,"values":["MIL-A4975F0E2B3447678FAD","1º SGT BM QPR Roberto Rivelino Alves VAZ (112.942-8)","SIM"]}
{"row":5,"values":["MIL-470AAD849114479A97A1","1º SGT BM QPR LUIZ FERNANDO Martins (125.843-3)","SIM"]}
{"row":6,"values":["MIL-5FDFFA3B4411462EA156","2º SGT BM VANESSA de Souza LIMA (148.181-1)","SIM"]}
{"row":7,"values":["MIL-EA6F1FF31CB4414A83A6","2º SGT BM Bruno FILBIDA Pereira (152.528-6)","SIM"]}
{"row":8,"values":["MIL-4181F803939441CEBA89","2º SGT BM Fernando de Souza TERRA (131.890-6)","SIM"]}
{"row":9,"values":["MIL-01F83BC19FED4AB098A1","2º SGT BM WANDERLEY BRUNO Fernandes (136.235-9)","SIM"]}
{"row":10,"values":["MIL-CEA1EC8F64FE4480B6CC","2º SGT BM ADRIANA Cristina Campos de Souza (131.823-7)","SIM"]}
{"row":11,"values":["MIL-03F0710C24794B2FA2BE","3º SGT BM ATÍLIO VITOR de Aguiar Paiva (132.387-2)","SIM"]}
{"row":12,"values":["MIL-0536DE9EB5394D88B15D","3º SGT BM Paulo Roberto NOVAIS JÚNIOR (136.395-1)","SIM"]}
{"row":13,"values":["MIL-C3614AE454B74C759284","3º SGT BM Gastão AIRES de Oliveira (136.171-6)","SIM"]}
{"row":14,"values":["MIL-D8A992073BB749F6AED0","3º SGT BM Francisco FIDELIS de Oliveira (136.246-6)","SIM"]}
{"row":15,"values":["MIL-4CD1FF6EB5B74E0EBF17","3º SGT BM SARAH da Silva BARBOSA (136.338-1)","SIM"]}
{"row":16,"values":["MIL-7E12AA31799A490C833D","3º SGT BM Ernane de Souza SILVA (136.567-5)","SIM"]}
{"row":17,"values":["MIL-5E9BB7A1AC36446B9A3D","3º SGT BM LEONARDO Joaquim da Silva (136.624-4)","SIM"]}
{"row":18,"values":["MIL-9FED92CE4D714CBFA7B1","3º SGT BM Giovani LEVI Monteiro (136.225-0)","SIM"]}
{"row":19,"values":["MIL-33DC18A1DD8A4FDA828D","3º SGT BM FERNANDA Ferreira Reis (172.615-7)","SIM"]}
{"row":20,"values":["MIL-C1C1F1B83F294EB3B4AB","3º SGT BM CAIRO ALEXANDRE Lemos Ribeiro (164.217-2)","SIM"]}
{"row":21,"values":["MIL-C5E5E364495544639297","CB BM LEONARDO de Araujo Alves (155.072-2)","SIM"]}
{"row":22,"values":["MIL-C6CD3E6657244E14BF6B","CB BM CARLOS EDUARDO Rodrigues Ferreira (154.855-1)","SIM"]}
{"row":23,"values":["MIL-6593E72C0F4C48348719","CB BM Rafael Silva de ASSUNÇÃO (155.077-1)","SIM"]}
{"row":24,"values":["MIL-16D826D206724286B330","CB BM Lucas dos Reis SANTOS (154.833-8)","SIM"]}
{"row":25,"values":["MIL-91AFC4FD4C5A4B01A14C","CB BM EDNILSON Ribeiro de Miranda (155.093-8)","SIM"]}
{"row":26,"values":["MIL-DD6E44B96ACC47128E3F","CB BM MARCELA Yamaguchi Alaó Fernandes (155.018-5)","SIM"]}
{"row":27,"values":["MIL-9C1B23AEF9CA4D0EA3F0","CB BM GRACIELE Godoy Cipriano Freire (155.084-7)","SIM"]}
{"row":28,"values":["MIL-A98CBBE4731444B1BE54","CB BM Rochel AUGUSTO Rodrigues (163.589-5)","SIM"]}
{"row":29,"values":["MIL-B0022E8F897E4C469F64","CB BM STELLA Rodrigues Bernardes (164.202-4)","SIM"]}
{"row":30,"values":["MIL-2687A9BE5C4846EFBAF5","CB BM Lucas de Souza ARANTES (172.903-7)","SIM"]}
{"row":31,"values":["MIL-EBD53B3B52144A9EBEA4","SD BM LUCAS FERNANDES VALADARES (178.615-1)","SIM"]}
{"row":32,"values":["MIL-09223BC0D990477683B3","SD BM TIAGO Andrade (184.461-2)","SIM"]}
{"row":33,"values":["MIL-BA186729A6844BE39532","SD BM Leonardo Cristiano de Souza MIRANDA (184.285-5)","SIM"]}
{"row":34,"values":["MIL-02BEB2209E68409084D3","SD BM ACHILES Emmanuel Américo Ribeiro (184.106-3)","SIM"]}
{"row":35,"values":["MIL-AFA90A45F1E54D96A2F8","SD BM Rodrigo SALGUEIRO de Melo (184.156-8)","SIM"]}
{"row":36,"values":["MIL-CA201ADB2C1E47A696E5","SD BM MARCELO Giovanni Cardoso de Souza (184.342-4)","SIM"]}
{"row":37,"values":["MIL-AAC8BBDE563C4FBDA2AE","SD BM FELIPE Guimarães OSÓRIO (189.625-7)","SIM"]}
{"row":38,"values":["MIL-01F91F4A93CC42ABA790","SD BM MARCOS Jonhnatan Cardoso de Souza (189.522-6)","SIM"]}
{"row":39,"values":["MIL-49FAABECC7B948F8A6C9","1º TEN BM Warley HELDER Conceição da Silva (136.554-3)","SIM"]}
{"row":40,"values":["MIL-3BF7670DC1264C408385","1º TEN BM André LUIZ Oliveira Veloso (152.802-5)","SIM"]}
```

## ALAS
```jsonl
{"sheet":"ALAS","excel_max_row":1000,"excel_max_column":3,"state":"visible","header":["id","nome","ativo"],"nonempty_rows":5,"data_rows":4,"sha256":"38b3354dba38002e84bb1f8c2ae03c0f43f28646309e36f7662bb0cd17a7accb","part":"INTEGRAL","part_rows":5}
{"row":1,"values":["id","nome","ativo"]}
{"row":2,"values":["ALA-0ED41A2E703E4FDAAAED","1ª Ala","SIM"]}
{"row":3,"values":["ALA-01755F0F1F9C48E89237","2ª Ala","SIM"]}
{"row":4,"values":["ALA-23E2C7C22D1D40D4AA6C","3ª Ala","SIM"]}
{"row":5,"values":["ALA-17E5272FA5084895A993","4ª Ala","SIM"]}
```

## MC040_ORDEM_MILITARES
```jsonl
{"sheet":"MC040_ORDEM_MILITARES","excel_max_row":40,"excel_max_column":3,"state":"visible","header":["militar_id","posicao","atualizado_em"],"nonempty_rows":40,"data_rows":39,"sha256":"40bc0d7315d66f703291a029a4c9c431fc70b67dc930b2dc8ad1323611749ef8","part":"INTEGRAL","part_rows":40}
{"row":1,"values":["militar_id","posicao","atualizado_em"]}
{"row":2,"values":["MIL-49FAABECC7B948F8A6C9",1.0,"2026-11-22T15:45:38.520Z"]}
{"row":3,"values":["MIL-3BF7670DC1264C408385",2.0,"2026-11-22T15:45:38.520Z"]}
{"row":4,"values":["MIL-63A59055C61D46AA8B90",3.0,"2026-11-22T15:45:38.520Z"]}
{"row":5,"values":["MIL-B35AA80048554572B137",4.0,"2026-11-22T15:45:38.520Z"]}
{"row":6,"values":["MIL-A4975F0E2B3447678FAD",5.0,"2026-11-22T15:45:38.520Z"]}
{"row":7,"values":["MIL-470AAD849114479A97A1",6.0,"2026-11-22T15:45:38.520Z"]}
{"row":8,"values":["MIL-5FDFFA3B4411462EA156",7.0,"2026-11-22T15:45:38.520Z"]}
{"row":9,"values":["MIL-EA6F1FF31CB4414A83A6",8.0,"2026-11-22T15:45:38.520Z"]}
{"row":10,"values":["MIL-4181F803939441CEBA89",9.0,"2026-11-22T15:45:38.520Z"]}
{"row":11,"values":["MIL-01F83BC19FED4AB098A1",10.0,"2026-11-22T15:45:38.520Z"]}
{"row":12,"values":["MIL-CEA1EC8F64FE4480B6CC",11.0,"2026-11-22T15:45:38.520Z"]}
{"row":13,"values":["MIL-03F0710C24794B2FA2BE",12.0,"2026-11-22T15:45:38.520Z"]}
{"row":14,"values":["MIL-0536DE9EB5394D88B15D",13.0,"2026-11-22T15:45:38.520Z"]}
{"row":15,"values":["MIL-C3614AE454B74C759284",14.0,"2026-11-22T15:45:38.520Z"]}
{"row":16,"values":["MIL-D8A992073BB749F6AED0",15.0,"2026-11-22T15:45:38.520Z"]}
{"row":17,"values":["MIL-4CD1FF6EB5B74E0EBF17",16.0,"2026-11-22T15:45:38.520Z"]}
{"row":18,"values":["MIL-7E12AA31799A490C833D",17.0,"2026-11-22T15:45:38.520Z"]}
{"row":19,"values":["MIL-5E9BB7A1AC36446B9A3D",18.0,"2026-11-22T15:45:38.520Z"]}
{"row":20,"values":["MIL-9FED92CE4D714CBFA7B1",19.0,"2026-11-22T15:45:38.520Z"]}
{"row":21,"values":["MIL-33DC18A1DD8A4FDA828D",20.0,"2026-11-22T15:45:38.520Z"]}
{"row":22,"values":["MIL-C1C1F1B83F294EB3B4AB",21.0,"2026-11-22T15:45:38.520Z"]}
{"row":23,"values":["MIL-C5E5E364495544639297",22.0,"2026-11-22T15:45:38.520Z"]}
{"row":24,"values":["MIL-C6CD3E6657244E14BF6B",23.0,"2026-11-22T15:45:38.520Z"]}
{"row":25,"values":["MIL-6593E72C0F4C48348719",24.0,"2026-11-22T15:45:38.520Z"]}
{"row":26,"values":["MIL-16D826D206724286B330",25.0,"2026-11-22T15:45:38.520Z"]}
{"row":27,"values":["MIL-91AFC4FD4C5A4B01A14C",26.0,"2026-11-22T15:45:38.520Z"]}
{"row":28,"values":["MIL-DD6E44B96ACC47128E3F",27.0,"2026-11-22T15:45:38.520Z"]}
{"row":29,"values":["MIL-9C1B23AEF9CA4D0EA3F0",28.0,"2026-11-22T15:45:38.520Z"]}
{"row":30,"values":["MIL-A98CBBE4731444B1BE54",29.0,"2026-11-22T15:45:38.520Z"]}
{"row":31,"values":["MIL-B0022E8F897E4C469F64",30.0,"2026-11-22T15:45:38.520Z"]}
{"row":32,"values":["MIL-2687A9BE5C4846EFBAF5",31.0,"2026-11-22T15:45:38.520Z"]}
{"row":33,"values":["MIL-EBD53B3B52144A9EBEA4",32.0,"2026-11-22T15:45:38.520Z"]}
{"row":34,"values":["MIL-09223BC0D990477683B3",33.0,"2026-11-22T15:45:38.520Z"]}
{"row":35,"values":["MIL-BA186729A6844BE39532",34.0,"2026-11-22T15:45:38.520Z"]}
{"row":36,"values":["MIL-02BEB2209E68409084D3",35.0,"2026-11-22T15:45:38.520Z"]}
{"row":37,"values":["MIL-AFA90A45F1E54D96A2F8",36.0,"2026-11-22T15:45:38.520Z"]}
{"row":38,"values":["MIL-CA201ADB2C1E47A696E5",37.0,"2026-11-22T15:45:38.520Z"]}
{"row":39,"values":["MIL-AAC8BBDE563C4FBDA2AE",38.0,"2026-11-22T15:45:38.520Z"]}
{"row":40,"values":["MIL-01F91F4A93CC42ABA790",39.0,"2026-11-22T15:45:38.520Z"]}
```

## MC037_FOTOS_OFICIAIS
```jsonl
{"sheet":"MC037_FOTOS_OFICIAIS","excel_max_row":1000,"excel_max_column":7,"state":"visible","header":["id","unidade","item_id","drive_file_id","nome","criado_em","origem_anexo_id"],"nonempty_rows":1,"data_rows":0,"sha256":"b765dc74acf41f52d1f1e594599275b0fa000b363f962555ad7f690b8d0fbf46","part":"INTEGRAL","part_rows":1}
{"row":1,"values":["id","unidade","item_id","drive_file_id","nome","criado_em","origem_anexo_id"]}
```

## MC037_LIMPEZA
```jsonl
{"sheet":"MC037_LIMPEZA","excel_max_row":1000,"excel_max_column":7,"state":"visible","header":["id","tipo","anexo_id","drive_file_id","momento","status","observacao"],"nonempty_rows":1,"data_rows":0,"sha256":"c1daf792c0a9df55fd0ba37d3f1605cd4b068532d305bea6b69ca69d1c5ab5b6","part":"INTEGRAL","part_rows":1}
{"row":1,"values":["id","tipo","anexo_id","drive_file_id","momento","status","observacao"]}
```

## MC053_LINKS
```jsonl
{"sheet":"MC053_LINKS","excel_max_row":1,"excel_max_column":8,"state":"visible","header":["id","titulo","descricao","categoria","drive_file_id","ativo","criado_em","atualizado_em"],"nonempty_rows":1,"data_rows":0,"sha256":"7d5eff76c0cc8d4d5b8192aa1cff50e5613d04613370e5b8e608eef757582724","part":"INTEGRAL","part_rows":1}
{"row":1,"values":["id","titulo","descricao","categoria","drive_file_id","ativo","criado_em","atualizado_em"]}
```
