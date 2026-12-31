# Salesforce 接口定义索引

Platform 模块对照实施表按完整的 Salesforce Platform 登记模块、契约差异和实施状态。[公开 OpenAPI](../../public/platform/v1.openapi.yaml)维护 OpenKindo HTTP 契约。[scope.yaml](scope.yaml)把资源、对象、类型、事件和调用样例关联到模块。OpenKindo Platform v1 使用 `/services/data/v1`。上游样例保留 Salesforce 的原始版本，索引只在匹配时将版本前缀映射到 OpenKindo 的资源目录。

用 `pnpm sf gaps` 查没有匹配到 HTTP 操作的上游样例。416 条请求中，280 条有候选 REST 操作，121 条未匹配，15 条 GraphQL 请求单列为 `referenceOnly`。OpenKindo 扩展不参与上游路径匹配。排除已放弃的专属资源后，按方法与路径段比对，统一版本和尾斜线。变量段可匹配具体值，但旧密码路径不再误配外部 ID。每条样例的 `candidates` 可包含多个候选操作，须另核对参数、类型、响应和授权。标有 `x-salesforce-evidence` 的操作缺少可用的上游响应，正式发布前须逐项复核。

查询路径匹配只表示资源位置相同。OpenKindo 以逻辑对象 SQL替换 SOQL，以普通文本和结构化参数替换 SOSL。上游 Bulk v1 目录下有 3 个查询样例实际使用 `/jobs/query` 系列路径，按 Bulk API 2.0 资源核对。

## 离线检索

在仓库根完成 `pnpm install --frozen-lockfile` 后运行以下命令。默认生成 `target/salesforce.jsonl`，每行一项。传入关键词列出匹配项，使用完整键返回参数、响应或字段定义。

```powershell
pnpm sf
pnpm sf gaps
pnpm sf "module:GraphQL API"
pnpm sf "module:SOQL"
pnpm sf rest:query
pnpm sf "module:Metadata API"
pnpm sf P07
pnpm sf PermissionSet
pnpm sf variant:getRelatedRecords
pnpm sf rest:describeSObject
pnpm sf rest:getSObjectByExternalId
pnpm sf object:SetupAuditTrail
pnpm sf metadata:CustomField
pnpm sf metadata:RetrieveRequest
pnpm sf rest:retrieve
pnpm sf rest:checkRetrieveStatus
pnpm sf reference:graphql
pnpm sf tooling:PackageInstallRequest
pnpm sf rpc:Subscribe
pnpm sf proto:FetchRequest
```

| 键前缀 | 证据及解释 |
|---|---|
| `module:` | 以实施表中的 Salesforce 模块名检索，包含分组、状态、OpenAPI 标签、契约差异和理由 |
| `rest:` | 开放草案的操作名。HTTP 方法、路径、参数、请求体和响应来自 OpenAPI，引用按同文档的 components 解析 |
| `variant:` | 关系读取、更新、删除及 Blob 读取。与外部 ID 路径只差占位符名称，按 OpenAPI 规范放在 `x-salesforce-path-variants` 中单独检索，不计入独立操作数 |
| `reference:graphql` | [GraphQL HTTP 参考](graphql.yaml)只保存上游路径和请求、响应外形，不含 Org 类型图。没有对应的 OpenKindo 路由或 SDK 方法 |
| `sample:` | [Postman 请求](snapshot/postman.jsonl)，键末为请求 ID。同一路径可有多种用法，不能用样例数估算接口数 |
| `object:` | [标准对象字段](snapshot/objects.jsonl)来自 JSforce 的静态类型。不能从可空性推断创建必填、可写性、记录可见范围或特定 Org 的有效字段 |
| `metadata:`、`tooling:`、`partner:`、`apex:` | [Salesforce 发布的 TypeScript 类型](https://www.npmjs.com/package/@salesforce/types/v/1.9.0)，分别有 2671、2885、378、47 项，不含汇总索引。跨命名空间可能重名。每个结果保留类型引用 |
| `rpc:`、`proto:` | [Pub/Sub API v1](snapshot/pub.proto) 的 6 个 RPC 和 19 个消息或枚举，包括流式方向、字段号和重放选项 |

实施项的 `status` 只有 `abandoned`（确认放弃）、`implemented`（已开发）、`pending`（待开发）。模块状态来自实施表，Pub/Sub RPC 随模块。HTTP 操作与同路径变体读取契约中的 `x-kindo-status`。确认放弃项保留在内部索引，不能出现在公开契约、客户端或开发者目录。纯上游类型和样例是对照证据，无独立的开发状态。

`scope.yaml` 中的 `groups` 和 `byTag` 说明操作或资源组对应的产品、实现模块和职责边界。某个上游类型被引用，只说明它是设计依据。比如 Sandbox 创建样例覆盖空环境开通，生产数据复制仍需独立定义和验收。

## Metadata 操作对照

运行 `pnpm sf metadata:retrieve` 可从上游方法名查到 `rest:retrieve`，反向检索看 `reference`。请求字段查 `metadata:RetrieveRequest`，不从同名方法的占位类型推断。索引根据锁定的 TypeScript 类型核对 15 组操作和响应。4 个部署操作采用 Salesforce 原有 REST 资源，另 11 个标记为 OpenKindo 扩展。具体映射和取回差异见Metadata 操作映射。

- [Metadata WSDL](snapshot/metadata.wsdl) 是 **v63.0** 参考原件，取自 [simple-salesforce 的固定提交](https://raw.githubusercontent.com/simple-salesforce/simple-salesforce/83b0f33eda0f3a0f0fe8313caa5de6d57472e5fd/simple_salesforce/metadata.wsdl)，保留文件中的 Salesforce 版权声明。[来源仓库许可](https://github.com/simple-salesforce/simple-salesforce/blob/83b0f33eda0f3a0f0fe8313caa5de6d57472e5fd/LICENSE)。原件 SHA-256 为 `7cab633d834c01fb4d0c05ff70a84f3ac9dc09c18b57d26f37079b86cb8020f4`。
- 以 [Salesforce WSC v68.0.0 源码包](https://repo.maven.apache.org/maven2/com/force/api/force-metadata-api/68.0.0/force-metadata-api-68.0.0-sources.jar) 的 `MetadataConnection` 和 Metadata API 指南核对操作。源码包 SHA-256 为 `4e1d5428628b5296ac0789cb0bf79280f9991730df0a62a8d1de6c21d20cb4e4`。两个版本的 15 个操作名一致，字段随版本变化。例如 `RetrieveRequest.rootTypesWithDependencies` 从 v64.0 起才提供。尚未用目标 Org 导出的 v68.0 WSDL 验证字段。
- 日常构建不解析 WSDL，也不使用 Java、SOAP 客户端或 GraphQL 代码生成。升级时单独核对 WSDL 的 `portType`、操作参数、组件类型和枚举，复核后再更新原件、版本和摘要。

## 来源和差异

HTTP 主要对照 Winter ’27 的 [REST API](https://resources.docs.salesforce.com/latest/latest/en-us/sfdc/pdf/api_rest.pdf)、[Metadata API](https://resources.docs.salesforce.com/latest/latest/en-us/sfdc/pdf/api_meta.pdf)、[Actions](https://resources.docs.salesforce.com/latest/latest/en-us/sfdc/pdf/api_action.pdf)、[Bulk API 2.0](https://resources.docs.salesforce.com/latest/latest/en-us/sfdc/pdf/api_asynch.pdf)、[Reports and Dashboards](https://resources.docs.salesforce.com/latest/latest/en-us/sfdc/pdf/salesforce_analytics_rest_api.pdf) 指南。链接指向最新文档，升级时核对封面版本。对象权限和运行时资源还要核对 [Object Reference](https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/sforce_api_objects_list.htm)、[Tooling API](https://developer.salesforce.com/docs/atlas.en-us.api_tooling.meta/api_tooling/)、[User Interface API](https://developer.salesforce.com/docs/atlas.en-us.uiapi.meta/uiapi/)、[Named Credentials](https://developer.salesforce.com/docs/platform/named-credentials/guide/get-started.html) 和 [Metadata Coverage](https://developer.salesforce.com/docs/metadata-coverage)。

- [Salesforce Postman 集合](https://github.com/forcedotcom/postman-salesforce-apis)默认版本 66.0，含不同版本的例子。排除 SOAP 后保留 416 条请求，其中 170 条无响应样例。路径占位符归一化，例子只保留结构，数组取首项，嵌套超过四层截断。`unparsed` 表示未解析，空数组不表示服务无返回。禁止由单个样例推断必填项、枚举全集或权限。
- 上游 CompactLayouts 样例多一个 `describe` 段，契约按 v68.0 指南。生成 OpenAPI 的早期样例使用 `href`，v68.0 按 `results` 和 `details` 分开取结果和状态。OAuth 使用量的 `{appId}/users` 与 `tokens/{tokenId}` 模板有字面交集，保留原方法和路径，路由须区分 GET、DELETE 并验证参数。列表视图与按记录推荐文章的模板也有交集，须优先匹配固定资源段并校验记录 ID。
- REST 指南第 155–159 页的外部 ID 读取没有 `fields` 参数。OpenKindo 要限制投影时，使用按记录 ID 读取或逻辑对象 SQL。关系遍历与 Blob 按第 159、183–186 页登记。Reports and Dashboards 第 261 页采用 `analytics/report-types`，部分早期示例使用不同拼写。
- Salesforce 的 sObjects OpenAPI 生成是按 Org 和访问权限裁剪的 Beta 能力。若测试 Org 已启用该能力，可用 `POST /services/data/v68.0/async/specifications/oas3` 和 `{"resources":["*"]}` 申请导出，按返回地址轮询并取回。版本必须与目标 Org 支持的最新版本相符。仅在获授权环境本地对照可用对象、字段、请求与错误。该导出不能覆盖其他所有资源族。

## 刷新快照

构建和检索不访问 Salesforce。只有更新参考版本才需准备下列原件，放到忽略目录 `target/sf/`，用 Node 和系统自带的 bsdtar（Windows 的 tar.exe）运行 `node tools/import-salesforce.mjs`。脚本只读取指定文件，去掉原始示例值和执行脚本。对照[来源摘要](snapshot/sha256.txt)复核变化，再运行 `pnpm verify`。不提交原始集合、凭据或测试 Org 数据。

| 本地原件 | 下载来源 |
|---|---|
| `postman.json`、`post.LICENSE` | [公开集合](https://www.postman.com/collections/12721794-67cb9baa-e0da-4986-957e-88d8734647e2) · [CC0](https://raw.githubusercontent.com/forcedotcom/postman-salesforce-apis/master/LICENSE) |
| `pub.proto`、`pub.LICENSE` | [Pub/Sub](https://raw.githubusercontent.com/forcedotcom/pub-sub-api/20fb138250aa603394a670733bb41930095e0e85/pubsub_api.proto) · [CC0](https://raw.githubusercontent.com/forcedotcom/pub-sub-api/20fb138250aa603394a670733bb41930095e0e85/LICENSE) |
| `jsforce.tgz` | [@jsforce/jsforce-node 3.13.4](https://registry.npmjs.org/@jsforce/jsforce-node/-/jsforce-node-3.13.4.tgz) · [MIT](snapshot/jsforce.LICENSE) |
