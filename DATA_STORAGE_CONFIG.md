# CogniNote 数据存储配置说明

## 问题说明

默认情况下，CogniNote 会将所有数据（笔记、笔记本、标签、任务等）保存在项目目录下的 `data` 文件夹中。如果您希望将数据保存到其他位置（如D盘），可以通过以下方式进行配置。

## 解决方案

### 方法一：使用环境变量（推荐）

1. **设置环境变量**
   - 在 Windows 系统中，您可以设置 `COGNOTE_DATA_DIR` 环境变量来指定数据存储路径
   - 例如：`COGNOTE_DATA_DIR=D:\CogniNote-Data`

2. **使用提供的启动脚本**
   - 运行 `start-with-custom-data-dir.bat` 文件
   - 该脚本会自动设置数据路径到 `D:\CogniNote-Data` 并启动应用

### 方法二：修改启动脚本

您可以修改 `start-with-custom-data-dir.bat` 文件中的路径：

```batch
set COGNOTE_DATA_DIR=您想要的路径
```

例如：
```batch
set COGNOTE_DATA_DIR=D:\我的文档\CogniNote
set COGNOTE_DATA_DIR=E:\数据\CogniNote
```

### 方法三：在命令行中设置

打开命令提示符或PowerShell，运行：

```cmd
set COGNOTE_DATA_DIR=D:\CogniNote-Data
node server.js
```

或在PowerShell中：

```powershell
$env:COGNOTE_DATA_DIR="D:\CogniNote-Data"
node server.js
```

## 数据迁移

如果您已经有现有数据需要迁移：

1. 停止 CogniNote 应用
2. 将现有的 `data` 文件夹复制到新的位置
3. 设置 `COGNOTE_DATA_DIR` 环境变量指向新位置
4. 重新启动应用

## 验证配置

启动应用后，在控制台中会显示：
```
CogniNote 数据存储路径: [您设置的路径]
```

这样您就可以确认数据存储路径是否正确设置。

## 注意事项

- 确保指定的路径存在写入权限
- 路径中不要包含特殊字符
- 建议使用绝对路径
- 数据文件夹会自动创建，无需手动创建