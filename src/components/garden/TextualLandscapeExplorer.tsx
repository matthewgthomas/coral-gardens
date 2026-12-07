import type { JSX } from 'react';
import type {
  AtlasEntity,
  AtlasRelationship,
  GardenHotspot,
  LayerId,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import {
  formatRelationshipVerb,
  GARDEN_ZONES,
  LAYER_MAP,
} from './gardenConfig';

interface TextualLandscapeExplorerProps {
  hotspots: GardenHotspot[];
  entityMap: Map<string, AtlasEntity>;
  relationships: AtlasRelationship[];
  activeLayers: LayerId[];
  selectedEntityId: string | null;
  onSelectEntity: (entityId: string, opts?: { openDrawer?: boolean }) => void;
  onInspectPassage: (passageId: string) => void;
}

export function TextualLandscapeExplorer({
  hotspots,
  entityMap,
  relationships,
  activeLayers,
  selectedEntityId,
  onSelectEntity,
  onInspectPassage,
}: TextualLandscapeExplorerProps): JSX.Element {
  return (
    <section
      className="cg-textual-explorer"
      aria-label="Textual Landscape Explorer: Omarakana and Surrounding Gardens"
    >
      <div className="cg-textual-header">
        <div>
          <p className="cg-eyebrow">Accessible Landscape Index · West to East</p>
          <h2 className="cg-textual-title">
            Textual Landscape Explorer — From Coral Reef to Omarakana’s Baku
          </h2>
          <p className="cg-textual-subtitle">
            Every spatial feature of the illustrated panorama is listed below across
            its four documented ecological and social zones, with Kilivila
            terminology, reconstruction status, and typed social relationships.
          </p>
        </div>
      </div>

      <div className="cg-zone-list">
        {GARDEN_ZONES.map((zone) => {
          const zoneHotspots = hotspots.filter((h) => h.zone === zone.id);
          return (
            <article key={zone.id} className="cg-zone-card">
              <header className="cg-zone-card-header">
                <div>
                  <span className="cg-zone-kilivila kilivila-term">
                    {zone.kilivila}
                  </span>
                  <h3 className="cg-zone-heading">{zone.name}</h3>
                </div>
                <span className="cg-zone-count">
                  {zoneHotspots.length}{' '}
                  {zoneHotspots.length === 1 ? 'hotspot' : 'hotspots'}
                </span>
              </header>

              <p className="cg-zone-summary">{zone.summary}</p>
              <p className="cg-zone-reconstruction-note">
                <strong>Cartographic basis:</strong> {zone.reconstructionNote}
              </p>

              <div className="cg-hotspot-cards">
                {zoneHotspots.map((hotspot) => {
                  const entity = entityMap.get(hotspot.entityId);
                  const isSelected = selectedEntityId === hotspot.entityId;
                  const matchesActiveLayer =
                    activeLayers.length === 0 ||
                    hotspot.layers.some((l) => activeLayers.includes(l));

                  const relatedEdges = relationships
                    .filter(
                      (r) =>
                        r.source === hotspot.entityId ||
                        r.target === hotspot.entityId
                    )
                    .slice(0, 4);

                  return (
                    <div
                      key={hotspot.id}
                      className={[
                        'cg-textual-hotspot-card',
                        isSelected ? 'is-selected' : '',
                        !matchesActiveLayer ? 'is-muted' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <div className="cg-textual-hotspot-top">
                        {entity && (
                          <BotanicalArt name={entity.illustration} size={64} />
                        )}
                        <div className="cg-textual-hotspot-headings">
                          <div className="cg-textual-badge-row">
                            <span
                              className={
                                hotspot.isReconstruction
                                  ? 'cg-recon-pill is-recon'
                                  : 'cg-recon-pill is-documented'
                              }
                            >
                              {hotspot.isReconstruction
                                ? 'Illustrative Reconstruction'
                                : 'Documented Layout Principle'}
                            </span>
                            {hotspot.layers.map((layerId) => (
                              <span
                                key={layerId}
                                className="cg-mini-layer-tag"
                              >
                                {LAYER_MAP[layerId].label}
                              </span>
                            ))}
                          </div>

                          <h4 className="cg-textual-hotspot-name">
                            {hotspot.kilivila && (
                              <span className="kilivila-term cg-kilivila-lead">
                                {hotspot.kilivila}
                              </span>
                            )}{' '}
                            <span>{hotspot.label}</span>
                          </h4>
                          <p className="cg-textual-caption">{hotspot.caption}</p>
                        </div>
                      </div>

                      {entity && (
                        <p className="cg-textual-summary">{entity.summary}</p>
                      )}

                      {relatedEdges.length > 0 && (
                        <div className="cg-textual-relations">
                          <span className="cg-textual-rel-heading">
                            Documented connections:
                          </span>
                          <div className="cg-textual-rel-pills">
                            {relatedEdges.map((edge) => {
                              const isOutgoing = edge.source === hotspot.entityId;
                              const peerId = isOutgoing ? edge.target : edge.source;
                              const peer = entityMap.get(peerId);
                              const verb = formatRelationshipVerb(
                                edge.type,
                                edge.label
                              );
                              return (
                                <button
                                  key={edge.id}
                                  type="button"
                                  className="cg-textual-rel-btn"
                                  onClick={() =>
                                    onSelectEntity(peerId, { openDrawer: true })
                                  }
                                >
                                  <span>
                                    {isOutgoing ? `${verb} →` : `← ${verb}`}{' '}
                                    <strong>
                                      {peer?.kilivila ?? peer?.name ?? peerId}
                                    </strong>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="cg-textual-actions">
                        <button
                          type="button"
                          className="cg-btn-folio"
                          onClick={() =>
                            onSelectEntity(hotspot.entityId, { openDrawer: true })
                          }
                        >
                          Open ethnographic folio
                        </button>
                        {entity && entity.passageIds[0] && (
                          <button
                            type="button"
                            className="cg-btn-source"
                            onClick={() => onInspectPassage(entity.passageIds[0])}
                          >
                            Source passage
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
