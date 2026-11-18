"use client";

import * as React from "react";

import { CpuIcon, KeyboardIcon, RadioTowerIcon, SearchIcon, ShieldAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";
import { CHAT_SEND_MODE_OPTIONS, type ChatSendMode, setChatSendMode, useChatSendMode } from "@/lib/chat-send-mode";
import type { Settings } from "@/lib/types";

import { UpdateCard } from "./_components/update-card";

export default function SystemSettingsPage() {
  const [trafficCapture, setTrafficCapture] = React.useState(false);
  const [agentTrafficBinding, setAgentTrafficBinding] = React.useState(false);
  const [webSearch, setWebSearch] = React.useState(false);
  const [backend, setBackend] = React.useState("ddgs");
  const [braveKeySet, setBraveKeySet] = React.useState(false);
  const [braveKeyInput, setBraveKeyInput] = React.useState("");
  const [tavilyKeySet, setTavilyKeySet] = React.useState(false);
  const [tavilyKeyInput, setTavilyKeyInput] = React.useState("");
  const [savingTavilyKey, setSavingTavilyKey] = React.useState(false);
  const [proxyInput, setProxyInput] = React.useState("");
  const [savingProxy, setSavingProxy] = React.useState(false);
  const [globalProxyInput, setGlobalProxyInput] = React.useState("");
  const [savingGlobalProxy, setSavingGlobalProxy] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [savingKey, setSavingKey] = React.useState(false);
  const [pyInterp, setPyInterp] = React.useState("");
  const [workers, setWorkers] = React.useState("3");
  const [savingWorkers, setSavingWorkers] = React.useState(false);
  // Scope of injected operating constraints (enabled by default).
  const [injectPlanner, setInjectPlanner] = React.useState(true);
  const [injectWorker, setInjectWorker] = React.useState(true);
  // Client-side preference stored directly in localStorage instead of /api/settings.
  const sendMode = useChatSendMode();

  const apply = React.useCallback((s: Settings) => {
    setTrafficCapture(!!s.traffic_capture);
    setAgentTrafficBinding(!!s.agent_traffic_binding);
    setWebSearch(!!s.web_search_enabled);
    setBackend(s.web_search_backend || "ddgs");
    setBraveKeySet(!!s.brave_key_set);
    setTavilyKeySet(!!s.tavily_key_set);
    setProxyInput(s.web_search_proxy ?? "");
    setGlobalProxyInput(s.global_proxy ?? "");
    setPyInterp(s.python_interpreter ?? "");
    setWorkers(String(s.workers ?? 3));
    setInjectPlanner(s.constraints_inject_planner !== false);
    setInjectWorker(s.constraints_inject_worker !== false);
  }, []);

  const saveWorkers = () => {
    const n = Number(workers);
    if (!Number.isInteger(n) || n <= 0) {
      toast.error("El número de procesos simultáneos debe ser un entero mayor que cero");
      return;
    }
    setSavingWorkers(true);
    api
      .setSettings({ workers: n })
      .then((s) => {
        apply(s);
        toast.success("Se guardó la cantidad de agentes simultáneos (aplica a las próximas tareas)");
      })
      .catch((e) => toast.error("Error al guardar: " + (e as Error).message))
      .finally(() => setSavingWorkers(false));
  };

  const savePython = () => {
    setSaving(true);
    api
      .setSettings({ python_interpreter: pyInterp.trim() })
      .then((s) => {
        apply(s);
        toast.success("Se guardó la configuración del intérprete de Python");
      })
      .catch((e) => toast.error("Error al guardar: " + (e as Error).message))
      .finally(() => setSaving(false));
  };
  const detectPython = () => {
    setSaving(true);
    api
      .detectPython()
      .then((r) => setPyInterp(r.python_interpreter))
      .catch(() => undefined)
      .finally(() => setSaving(false));
  };

  React.useEffect(() => {
    api
      .settings()
      .then(apply)
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, [apply]);

  const toggleTraffic = (v: boolean) => {
    setTrafficCapture(v); // optimistic
    setSaving(true);
    api
      .setSettings({ traffic_capture: v })
      .then(apply)
      .catch(() => setTrafficCapture(!v)) // revert on failure
      .finally(() => setSaving(false));
  };

  const toggleInjectPlanner = (v: boolean) => {
    setInjectPlanner(v); // optimistic
    api
      .setSettings({ constraints_inject_planner: v })
      .then(apply)
      .catch(() => setInjectPlanner(!v)); // revert on failure
  };

  const toggleAgentTrafficBinding = (v: boolean) => {
    setAgentTrafficBinding(v);
    setSaving(true);
    api
      .setSettings({ agent_traffic_binding: v })
      .then((s) => {
        apply(s);
        toast.success(v ? "Se activó la asociación automática de tráfico con agentes" : "Se desactivó la asociación automática de tráfico con agentes");
      })
      .catch((e) => {
        setAgentTrafficBinding(!v);
        toast.error(`Error al guardar: ${(e as Error).message}`);
      })
      .finally(() => setSaving(false));
  };

  const toggleInjectWorker = (v: boolean) => {
    setInjectWorker(v); // optimistic
    api
      .setSettings({ constraints_inject_worker: v })
      .then(apply)
      .catch(() => setInjectWorker(!v)); // revert on failure
  };

  // Persist a web-search patch (enable and/or backend). Optimistic with refetch.
  const saveWebSearch = (patch: Partial<Settings>) => {
    setSaving(true);
    api
      .setSettings(patch)
      .then((s) => {
        apply(s);
        toast.success("Se guardó la configuración de búsqueda web");
      })
      .catch((e) => {
        toast.error("Error al guardar: " + (e as Error).message);
        api
          .settings()
          .then(apply)
          .catch(() => undefined);
      })
      .finally(() => setSaving(false));
  };

  const saveBraveKey = () => {
    setSavingKey(true);
    api
      .setSettings({ brave_search_api_key: braveKeyInput })
      .then((s) => {
        apply(s);
        setBraveKeyInput("");
        toast.success("Se guardó la clave de API de Brave");
      })
      .catch((e) => toast.error("Error al guardar: " + (e as Error).message))
      .finally(() => setSavingKey(false));
  };

  const saveTavilyKey = () => {
    setSavingTavilyKey(true);
    api
      .setSettings({ tavily_search_api_key: tavilyKeyInput })
      .then((s) => {
        apply(s);
        setTavilyKeyInput("");
        toast.success("Se guardó la clave de API de Tavily");
      })
      .catch((e) => toast.error("Error al guardar: " + (e as Error).message))
      .finally(() => setSavingTavilyKey(false));
  };

  const saveProxy = () => {
    setSavingProxy(true);
    api
      .setSettings({ web_search_proxy: proxyInput.trim() })
      .then((s) => {
        apply(s);
        toast.success(proxyInput.trim() ? "Se guardó el proxy de salida" : "Se quitó el proxy de salida (conexión directa)");
      })
      .catch((e) => toast.error("Error al guardar: " + (e as Error).message))
      .finally(() => setSavingProxy(false));
  };

  const saveGlobalProxy = () => {
    setSavingGlobalProxy(true);
    api
      .setSettings({ global_proxy: globalProxyInput.trim() })
      .then((s) => {
        apply(s);
        toast.success(globalProxyInput.trim() ? "Se guardó el proxy global" : "Se quitó el proxy global (conexión directa)");
      })
      .catch((e) => toast.error("Error al guardar: " + (e as Error).message))
      .finally(() => setSavingGlobalProxy(false));
  };

  // Run a real "test" search ("test") against the CURRENT form values (backend +
  // proxy + entered key), falling back to saved values server-side. Toasts result.
  const runTest = () => {
    setTesting(true);
    api
      .testWebSearch({
        web_search_backend: backend,
        web_search_proxy: proxyInput.trim(),
        brave_search_api_key: braveKeyInput,
        tavily_search_api_key: tavilyKeyInput,
      })
      .then((r) => {
        if (r.ok) toast.success(`La prueba de búsqueda fue correcta · ${r.backend} devolvió ${r.count} resultados`);
        else toast.error("Error en la prueba de búsqueda: " + (r.error || "Error desconocido"));
      })
      .catch((e) => toast.error("Error en la prueba de búsqueda: " + (e as Error).message))
      .finally(() => setTesting(false));
  };

  // brave-free selected but no key stored and none being entered → tool stays off.
  const braveNeedsKey = webSearch && backend === "brave-free" && !braveKeySet;

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Configuración del sistema</h1>
        <p className="text-muted-foreground text-sm">Opciones generales de ejecución</p>
      </div>

      {/* Use CSS columns instead of grid. The web search card is taller than the others and its size depends on the selected provider.
          Brave and Tavily API key fields render conditionally, so a grid would leave large empty spaces.
          Columns balance independent heights. Use margin-bottom for vertical spacing, rather than gap.
          column-gap controls horizontal spacing only. */}
      <div className="columns-1 gap-4 md:gap-6 lg:columns-2">
        <UpdateCard />

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RadioTowerIcon className="size-4" />
              Captura de tráfico
            </CardTitle>
            <CardDescription>
              Al activarlo, se registrará el tráfico HTTP de los agentes y se habilitarán las herramientas traffic_search / traffic_get
              junto con la configuración del proxy correspondiente.
              <br />
              Cuando está desactivado (predeterminado), no se registra tráfico HTTP: los agentes
              <b>no</b> reciben la configuración del proxy ni las herramientas de tráfico. El cambio se aplica al reconstruir los agentes.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <Label htmlFor="traffic-capture" className="text-sm font-normal text-muted-foreground">
              {trafficCapture ? "Activado · Registro de tráfico y proxy habilitados" : "Desactivado · Sin registro de tráfico ni proxy"}
            </Label>
            <Switch
              id="traffic-capture"
              checked={trafficCapture}
              disabled={!loaded || saving}
              onCheckedChange={toggleTraffic}
            />
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RadioTowerIcon className="size-4" />
              Asociación automática de tráfico a agentes
            </CardTitle>
            <CardDescription id="agent-traffic-binding-description">
              Desactivado por defecto. Al activarlo, el agente de informes puede asociar solicitudes y respuestas HTTP existentes a los hallazgos antes de crear el informe.
              <b>Examinar registros y llamar a herramientas adicionales aumenta el consumo de tokens.</b>
              <br />
              Los informes siguen funcionando aunque no haya tráfico coincidente. Esta opción no afecta a la captura, las asociaciones manuales ni las evidencias guardadas. Se aplicará en la siguiente ejecución del agente
              y, al desactivarse, se impedirán las nuevas asociaciones automáticas.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <Label htmlFor="agent-traffic-binding" className="text-sm font-normal text-muted-foreground">
              {agentTrafficBinding ? "Activado · Aumenta el consumo de tokens" : "Desactivado · Sigue permitiendo asociaciones manuales"}
            </Label>
            <Switch
              id="agent-traffic-binding"
              aria-describedby="agent-traffic-binding-description"
              checked={agentTrafficBinding}
              disabled={!loaded || saving}
              onCheckedChange={toggleAgentTrafficBinding}
            />
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RadioTowerIcon className="size-4" />
              Proxy global
            </CardTitle>
            <CardDescription>
              El <b>tráfico de destino</b> de los agentes utilizará este proxy. Admite <b>http / https / socks5</b> con autenticación opcional{" "}
              <code>user:pass</code>. Déjalo vacío para utilizar una conexión directa.
              <br />
              Con la <b>captura de tráfico activada</b>, funciona como proxy de salida del registrador. Si la captura está desactivada, se proporciona
              a las herramientas de red del agente. Es independiente del proxy de búsqueda y del proxy LLM.
              <br />
              <b>Nota</b>: si la captura está desactivada, la compatibilidad con socks5 depende del soporte de <code>ALL_PROXY</code> de cada herramienta (por ejemplo, curl
              lo admite, pero otras pueden ignorarlo). Las aplicaciones pueden utilizar el proxy de captura
              para gestionar el tráfico de manera uniforme.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Label htmlFor="global-proxy" className="text-sm font-normal text-muted-foreground">
              Dirección del proxy
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="global-proxy"
                autoComplete="off"
                placeholder="socks5://user:pass@host:1080 o http://host:port (vacío = conexión directa)"
                value={globalProxyInput}
                disabled={!loaded || savingGlobalProxy}
                onChange={(e) => setGlobalProxyInput(e.target.value)}
              />
              <Button type="button" onClick={saveGlobalProxy} disabled={!loaded || savingGlobalProxy}>
                Guardar
              </Button>
            </div>
            <p className="text-muted-foreground text-xs">
              {globalProxyInput.trim() ? "Configurado · El tráfico de destino utiliza este proxy" : "Sin configurar · Conexión directa"}
            </p>
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldAlertIcon className="size-4" />
              Aplicar restricciones de operación
            </CardTitle>
            <CardDescription>
              Al activarlo, se incorporan las <b>restricciones de operación</b> de cada tarea (reglas de permitir/denegar definidas en su resumen) a los agentes
              para definir los límites de su actividad.
              <br />
              Puedes aplicarlas por separado al <b>planificador (planner)</b> y al <b>ejecutor (worker)</b>
              ; ambos están activados por defecto. Los cambios se aplican en el siguiente ciclo. Si se desactiva, el agente dejará de recibirlas.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="inject-planner" className="text-sm font-normal text-muted-foreground">
                Aplicar al planificador (planner){injectPlanner ? " · Activado" : " · Desactivado"}
              </Label>
              <Switch
                id="inject-planner"
                checked={injectPlanner}
                disabled={!loaded}
                onCheckedChange={toggleInjectPlanner}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="inject-worker" className="text-sm font-normal text-muted-foreground">
                Aplicar al ejecutor (worker){injectWorker ? " · Activado" : " · Desactivado"}
              </Label>
              <Switch
                id="inject-worker"
                checked={injectWorker}
                disabled={!loaded}
                onCheckedChange={toggleInjectWorker}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SearchIcon className="size-4" />
              Búsqueda web
            </CardTitle>
            <CardDescription>
              Esta es la <b>opción principal de búsqueda web y del proveedor</b>. Al activarla, cada agente podrá decidir desde su propia configuración si usa
              <b>web_search</b> (devuelve títulos, enlaces y resúmenes; WebFetch obtiene el texto completo). La búsqueda web <b>no utiliza</b>
              el proxy de registro y es independiente de la captura de tráfico.
              <br />
              Puedes elegir entre <b>DuckDuckGo (ddgs)</b> (sin clave), <b>Brave (gratuito)</b> (requiere clave),{" "}
              <b>Tavily</b> (requiere clave) y <b>DeepSeek</b> (utiliza la configuración LLM actual). Cuando la opción principal está desactivada, los
              agentes no pueden activar la búsqueda web.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="web-search" className="text-sm font-normal text-muted-foreground">
                {webSearch ? "Búsqueda global activada · Cada agente puede configurarla" : "Desactivado · La búsqueda no está disponible para los agentes"}
              </Label>
              <Switch
                id="web-search"
                checked={webSearch}
                disabled={!loaded || saving}
                onCheckedChange={(v) => {
                  setWebSearch(v); // optimistic
                  saveWebSearch({ web_search_enabled: v });
                }}
              />
            </div>

            {webSearch && (
              <div className="flex items-center justify-between gap-4">
                <Label className="text-sm font-normal text-muted-foreground">Proveedor de búsqueda</Label>
                <Select
                  value={backend}
                  disabled={!loaded || saving}
                  onValueChange={(v) => {
                    setBackend(v); // optimistic
                    saveWebSearch({ web_search_backend: v });
                  }}
                >
                  <SelectTrigger className="w-48 shrink-0">
                    <SelectValue placeholder="Seleccionar proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ddgs">DuckDuckGo (ddgs · gratis, sin clave)</SelectItem>
                    <SelectItem value="brave-free">Brave (versión gratuita · requiere clave)</SelectItem>
                    <SelectItem value="tavily">Tavily (requiere clave)</SelectItem>
                    <SelectItem value="deepseek">DeepSeek (oficial)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {webSearch && backend === "deepseek" && (
              <div className="border-border/60 bg-muted/30 flex flex-col gap-2 rounded-md border p-3">
                <p className="text-sm font-medium">Búsqueda web oficial de DeepSeek</p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Este proveedor utiliza <b>la configuración LLM activa</b>. Por eso
                  <b>solo admite modelos oficiales de DeepSeek</b> y requiere que esa configuración <b>utilice el protocolo anthropic</b>
                  porque su endpoint compatible con OpenAI no admite la búsqueda del servidor. Cambiar la configuración LLM podría deshabilitar este proveedor.
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  A diferencia de otros proveedores, <b>DeepSeek realiza la búsqueda en sus servidores</b>. Cada consulta consume una llamada adicional al modelo y genera costes de tokens
                  ; las solicitudes <b>no pasan por el proxy de salida</b> ni <b>se registran como tráfico</b>. Los resultados <b>solo incluyen títulos y enlaces</b>
                  (sin resumen); WebFetch puede obtener el texto completo.
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Comprueba que se cumplan estos requisitos. Puedes utilizar el botón «Probar búsqueda» para verificarlo.
                </p>
              </div>
            )}

            {webSearch && backend === "brave-free" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="brave-key" className="text-sm font-normal text-muted-foreground">
                  Brave Search API Key
                  {braveKeySet && <span className="ml-2 text-xs text-emerald-500">Configurado</span>}
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="brave-key"
                    type="password"
                    autoComplete="off"
                    placeholder={braveKeySet ? "Configurado (dejar vacío para no cambiar)" : "Introducir clave API de Brave"}
                    value={braveKeyInput}
                    disabled={!loaded || savingKey}
                    onChange={(e) => setBraveKeyInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    onClick={saveBraveKey}
                    disabled={!loaded || savingKey || braveKeyInput.trim() === ""}
                  >
                    Guardar
                  </Button>
                </div>
                {braveNeedsKey && (
                  <p className="text-xs text-amber-500">
                    Seleccionaste Brave, pero falta su clave de API; la búsqueda no estará disponible hasta guardarla.
                  </p>
                )}
                <p className="text-muted-foreground text-xs">
                  La versión gratuita permite unas 2000 consultas al mes. Consigue la clave en https://brave.com/search/api/.
                </p>
              </div>
            )}

            {webSearch && backend === "tavily" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="tavily-key" className="text-sm font-normal text-muted-foreground">
                  Tavily Search API Key
                  {tavilyKeySet && <span className="ml-2 text-xs text-emerald-500">Configurado</span>}
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="tavily-key"
                    type="password"
                    autoComplete="off"
                    placeholder={tavilyKeySet ? "Configurado (dejar vacío para no cambiar)" : "Introducir clave API de Tavily (tvly-…)"}
                    value={tavilyKeyInput}
                    disabled={!loaded || savingTavilyKey}
                    onChange={(e) => setTavilyKeyInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    onClick={saveTavilyKey}
                    disabled={!loaded || savingTavilyKey || tavilyKeyInput.trim() === ""}
                  >
                    Guardar
                  </Button>
                </div>
                {webSearch && backend === "tavily" && !tavilyKeySet && (
                  <p className="text-xs text-amber-500">
                    Seleccionaste Tavily, pero falta su clave de API; la búsqueda no estará disponible hasta guardarla.
                  </p>
                )}
                <p className="text-muted-foreground text-xs">Visita https://tavily.com para registrarte y obtener una clave de API.</p>
              </div>
            )}

            {webSearch && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="ws-proxy" className="text-sm font-normal text-muted-foreground">
                  Proxy de salida (opcional)
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="ws-proxy"
                    autoComplete="off"
                    placeholder="http://host:port o socks5://host:port (vacío = conexión directa)"
                    value={proxyInput}
                    disabled={!loaded || savingProxy}
                    onChange={(e) => setProxyInput(e.target.value)}
                  />
                  <Button type="button" onClick={saveProxy} disabled={!loaded || savingProxy}>
                    Guardar
                  </Button>
                </div>
                <p className="text-muted-foreground text-xs">
                  Proxy de salida independiente utilizado únicamente para las solicitudes de búsqueda. No afecta al registro de tráfico.
                </p>
              </div>
            )}

            {webSearch && (
              <div className="flex items-center justify-between gap-4 border-t pt-4">
                <p className="text-muted-foreground text-xs">
                  Realiza una búsqueda de prueba con el proveedor, proxy y clave actuales para verificar la configuración.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={runTest}
                  disabled={!loaded || testing}
                  className="shrink-0"
                >
                  {testing ? "Probando…" : "Probar búsqueda"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RadioTowerIcon className="size-4" />
              Scripts personalizados · Intérprete de Python
            </CardTitle>
            <CardDescription>
              Las herramientas personalizadas de tipo <b>script</b> utilizan este intérprete de Python. Se detecta automáticamente al iniciar (priorizando python3). También puedes introducir una ruta absoluta a un entorno virtual o
              una versión específica; déjalo vacío para detectar automáticamente el intérprete.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Input
                className="font-mono text-sm"
                placeholder="/usr/bin/python3 (vacío = detección automática)"
                value={pyInterp}
                disabled={!loaded || saving}
                onChange={(e) => setPyInterp(e.target.value)}
              />
              <Button variant="outline" onClick={detectPython} disabled={!loaded || saving}>
                Detectar de nuevo
              </Button>
              <Button onClick={savePython} disabled={!loaded || saving}>
                Guardar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CpuIcon className="size-4" />
              Concurrencia · Número de agentes de trabajo
            </CardTitle>
            <CardDescription>
              Cantidad de agentes que pueden trabajar simultáneamente por tarea (predeterminado: 3). Un valor mayor supone más trabajo paralelo y mayor consumo. Los cambios
              <b>solo afectan a las próximas tareas</b>, no a las que ya están en ejecución.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={1}
                className="w-32 font-mono text-sm"
                placeholder="3"
                value={workers}
                disabled={!loaded || savingWorkers}
                onChange={(e) => setWorkers(e.target.value)}
              />
              <Button onClick={saveWorkers} disabled={!loaded || savingWorkers}>
                Guardar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4 break-inside-avoid md:mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyboardIcon className="size-4" />
              Tecla para enviar mensajes del chat
            </CardTitle>
            <CardDescription>
              Esta opción se comparte entre el chat y el cuadro de texto del agente principal de cada tarea. Se aplica inmediatamente, sin necesidad de guardar.
              <br />
              Esta preferencia <b>solo se guarda en este navegador</b>, no se sincroniza con tu cuenta. Deberás configurarla de nuevo si cambias de navegador o borras los datos del sitio.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <Label htmlFor="chat-send-mode" className="text-sm font-normal text-muted-foreground">
              Modo de envío
            </Label>
            <Select value={sendMode} onValueChange={(v) => setChatSendMode(v as ChatSendMode)}>
              <SelectTrigger id="chat-send-mode" className="w-72">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CHAT_SEND_MODE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
